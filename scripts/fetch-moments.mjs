/**
 * Sync "Moments" (碎碎念) from GitHub Issues into src/data/moments.json at build time.
 *
 * Security guarantees:
 * 1. Queries GitHub Issues API using read-only GITHUB_TOKEN (never exposed to frontend).
 * 2. Enforces strict case-insensitive author allowlist (default: WanliYoung) AND excludes PRs,
 *    preventing untrusted users from polluting a public repository's Moments page.
 * 3. Renders Markdown to HTML and passes through sanitize-html strict allowlist to block XSS.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const REPO = process.env.GITHUB_REPOSITORY || 'wanliroads/wanliroads.github.io';
const TOKEN = process.env.GITHUB_TOKEN || '';
const MOMENT_LABEL = (process.env.MOMENT_LABEL || 'moment').trim();
const ALLOWED_AUTHORS = (process.env.ALLOWED_AUTHORS || 'WanliYoung')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/moments.json');

const SANITIZE_OPTIONS = {
  allowedTags: [
    'p', 'br', 'hr',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'strong', 'b', 'em', 'i', 'del', 's', 'code', 'pre',
    'blockquote', 'ul', 'ol', 'li',
    'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'details', 'summary', 'sub', 'sup',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'loading'],
    code: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: {
    img: ['http', 'https'],
  },
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', {
      target: '_blank',
      rel: 'noopener noreferrer',
    }),
    img: sanitizeHtml.simpleTransform('img', {
      loading: 'lazy',
    }),
  },
};

async function fetchAuthorIssues(owner, repo, creator) {
  const results = [];
  let page = 1;
  while (true) {
    const url = new URL(`https://api.github.com/repos/${owner}/${repo}/issues`);
    url.searchParams.set('state', 'open');
    url.searchParams.set('labels', MOMENT_LABEL);
    url.searchParams.set('creator', creator);
    url.searchParams.set('sort', 'created');
    url.searchParams.set('direction', 'desc');
    url.searchParams.set('per_page', '100');
    url.searchParams.set('page', String(page));

    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'wanliroads-blog-moments-sync',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (TOKEN) {
      headers.Authorization = `Bearer ${TOKEN}`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`GitHub API ${res.status}: ${text.slice(0, 200)}`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    results.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return results;
}

async function main() {
  const [owner, repo] = REPO.split('/');
  if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_REPOSITORY: ${REPO}`);
  }

  let rawIssues = [];
  try {
    const seen = new Set();
    for (const author of ALLOWED_AUTHORS) {
      const issues = await fetchAuthorIssues(owner, repo, author);
      for (const issue of issues) {
        if (!seen.has(issue.id)) {
          seen.add(issue.id);
          rawIssues.push(issue);
        }
      }
    }
  } catch (err) {
    console.warn(`[fetch-moments] Failed to fetch GitHub Issues: ${err.message}`);
    try {
      await fs.access(OUTPUT_PATH);
      console.warn('[fetch-moments] Keeping existing src/data/moments.json');
      return;
    } catch {
      await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
      await fs.writeFile(OUTPUT_PATH, '[]\n', 'utf-8');
      console.warn('[fetch-moments] Initialized empty src/data/moments.json');
      return;
    }
  }

  // Strict client-side verification of author allowlist, non-PR, and label
  const verified = rawIssues
    .filter((issue) => {
      if (issue.pull_request) return false;
      const login = (issue.user?.login || '').toLowerCase();
      if (!ALLOWED_AUTHORS.includes(login)) return false;
      const labels = (issue.labels || []).map((l) =>
        (typeof l === 'string' ? l : l.name || '').toLowerCase()
      );
      return labels.includes(MOMENT_LABEL.toLowerCase());
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((issue) => {
      const bodyMd = (issue.body || '').trim();
      const rawHtml = bodyMd ? marked.parse(bodyMd, { gfm: true, breaks: true }) : '';
      const cleanHtml = sanitizeHtml(String(rawHtml), SANITIZE_OPTIONS);
      const extraTags = (issue.labels || [])
        .map((l) => (typeof l === 'string' ? l : l.name || '').trim())
        .filter((name) => name && name.toLowerCase() !== MOMENT_LABEL.toLowerCase());

      return {
        id: issue.id,
        number: issue.number,
        title: (issue.title || '').trim(),
        createdAt: issue.created_at,
        updatedAt: issue.updated_at,
        author: issue.user?.login || '',
        url: issue.html_url,
        tags: extraTags,
        html: cleanHtml,
      };
    });

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(verified, null, 2) + '\n', 'utf-8');
  console.log(
    `[fetch-moments] Synced ${verified.length} verified moment(s) from ${REPO} (allowlist: ${ALLOWED_AUTHORS.join(', ')}).`
  );
}

main().catch((err) => {
  console.error('[fetch-moments] Fatal error:', err);
  process.exit(1);
});

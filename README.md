# Wanli Roads

基于 **Astro 5 + Tailwind CSS v4** 构建的轻量级个人静态博客，零第三方后端，通过 GitHub Actions 自动部署至 `https://wanliroads.github.io`。

## 日常使用指南

### 1. 发布或修改长文（任意设备网页端）
在 `src/content/posts/` 目录下新建或编辑 `.md` 文件（推荐命名：`YYYY-MM-topic-slug.md`），顶部包含 Frontmatter：

```yaml
---
title: "文章标题"
pubDate: 2026-12-15
description: "可选的一句话摘要"
category: "科研"
tags:
  - "标签1"
---
```

提交到 `main` 分支后，GitHub Actions 会自动构建并发布。支持标准 Markdown、代码块高亮与 LaTeX 数学公式（`$...$` / `$$...$$`）。

### 2. 移动端随时写“碎碎念”（Moments）
1. 在 GitHub 仓库的 **Issues** 中（可使用 GitHub Mobile App）新建一条 Issue。
2. 给 Issue 打上 `moment` 标签（可额外加其他标签如 `生活`、`科研` 作为展示标签）。
3. 提交后自动触发 GitHub Actions，抓取并固化为静态页面展示在 `/moments/`。
4. **安全机制**：同步脚本 `scripts/fetch-moments.mjs` 仅同步作者在白名单（`WanliYoung`）内的 Open Issues，且正文经白名单 HTML 消毒防 XSS，公开仓库也不会被陌生人的 Issue 污染。

### 3. 开启 GitHub Pages（首次部署一次性操作）
推送代码后，进入仓库 **Settings → Pages → Build and deployment**，将 **Source** 选择为 **GitHub Actions**。

### 4. 开启 Giscus 评论（按需配置）
1. 进入仓库 **Settings → Features**，勾选开启 **Discussions**。
2. 在 GitHub Marketplace 安装 **Giscus** App 并授权 `wanliroads/wanliroads.github.io`。
3. 在 Giscus 配置页获取 `repoId` 与 `categoryId`，填入 `src/site.config.ts` 的 `giscus` 字段并将 `enabled` 设为 `true` 即可。

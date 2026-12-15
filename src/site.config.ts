export interface GiscusConfig {
  enabled: boolean;
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  mapping: 'pathname' | 'url' | 'title' | 'og:title';
  lang: string;
}

export const siteConfig = {
  title: 'Wanli Roads',
  subtitle: '记录科研、技术与生活的碎片',
  description: 'Wanli 的个人博客——记录科研笔记、技术折腾与日常思考。',
  url: 'https://wanliroads.github.io',
  lang: 'zh-CN',
  author: {
    name: 'Wanli',
    handle: 'WanliYoung',
    avatar: '/images/avatar.png',
    bio: '记录科研、代码、阅读与旅途中的所思所想。',
    email: '1194970401@qq.com',
    github: 'https://github.com/WanliYoung',
  },
  nav: [
    { label: '首页', href: '/' },
    { label: '文章', href: '/posts/' },
    { label: '碎碎念', href: '/moments/' },
    { label: '关于', href: '/about/' },
  ],
  moments: {
    repo: 'wanliroads/wanliroads.github.io',
    label: 'moment',
    allowedAuthors: ['WanliYoung'],
  },
  /**
   * Giscus 评论配置（基于 GitHub Discussions，零第三方后端）
   * 启用步骤：
   * 1. 在 wanliroads/wanliroads.github.io 仓库 Settings -> Features 开启 Discussions
   * 2. 在 GitHub Marketplace 安装 Giscus App 并授权本仓库
   * 3. 前往 Giscus 官网生成配置，将 repoId 与 categoryId 填入下方，并将 enabled 改为 true
   */
  giscus: {
    enabled: false,
    repo: 'wanliroads/wanliroads.github.io',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    lang: 'zh-CN',
  } satisfies GiscusConfig,
} as const;

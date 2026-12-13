export const siteConfig = {
  name: 'dumpiez',
  title: 'dumpiez',
  subtitle: 'Write some diaries, write some articles.',
  description:
    'A quiet blog by dumpiez — daily notes and longer articles, written one page at a time.',
  url: 'https://blog.dumpiez.com',
  author: 'dumpiez',
  language: 'en',
  pagination: {
    diaryPerPage: 10,
    postsPerPage: 8,
  },
  navigation: [
    { label: 'Diary', href: '/' },
    { label: 'Articles', href: '/posts' },
  ],
};

export type SiteConfig = typeof siteConfig;

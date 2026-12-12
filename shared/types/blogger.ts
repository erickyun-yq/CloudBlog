export interface BloggerInfo {
  bloggerName: string
  avatar: string
  motto: string
  smallMotto: string
  icons: { icon: string, link: string }[]
  encouragement: string[]
  description: string[]
}

export const DEFAULT_BLOGGER_INFO: BloggerInfo = {
  bloggerName: 'geek',
  avatar: '/avatar.webp',
  motto: 'Share technology life',
  smallMotto: 'Share technology life',
  icons: [{ icon: 'meteor-icons:tiktok', link: 'https://www.douyin.com/' }, { icon: 'charm:github', link: 'https://github.com/' }],
  encouragement: ['Hello World', 'Hello World', 'Hello World'],
  description: ['Hello World', 'Hello World', 'Hello World'],
}
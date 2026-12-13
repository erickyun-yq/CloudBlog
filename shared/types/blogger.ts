export interface BloggerInfo {
  bloggerName: string
  avatar: string
  motto: string
  smallMotto: string
  onlineIcon: string
  icons: { icon: string, link: string }[]
  encouragement: string[]
  description: string[]
}

export const DEFAULT_BLOGGER_INFO: BloggerInfo = {
  bloggerName: 'geek',
  avatar: '/avatar.webp',
  motto: 'Share technology life',
  smallMotto: 'Share technology life',
  onlineIcon: 'noto:grimacing-face',
  icons: [{ icon: 'meteor-icons:tiktok', link: 'https://www.douyin.com/' }, { icon: 'charm:github', link: 'https://github.com/' }],
  encouragement: ['Hello World', 'welcome to website', 'you are too bad!'],
  description: ['welcome to website!', 'This website is about design technology and sharing', 'How are you?'],
}
export interface WebsiteInfo {
  website: string
  logo: string
  favicon: string
  title: string
  description: string
  websiteUrl: string
  icpNumber: string
  icpLink: string
  policeNumber: string
  policeLink: string
  establishedTime: string
  copyright: string
  createdAt: string
  updatedAt: string
}

export const DEFAULT_WEBSITE_INFO: WebsiteInfo = {
  website: 'geek\'s blog',
  logo: '/logo.svg',
  favicon: '/favicon.ico',
  title: 'geek\'s cloud',
  description: '',
  websiteUrl: '',
  icpNumber: '京ICP备20190000000号',
  icpLink: '',
  policeNumber: '京公网安备 00000001号',
  policeLink: '',
  establishedTime: '2019',
  copyright: 'by geek\'s blog.',
  createdAt: '',
  updatedAt: '',
}

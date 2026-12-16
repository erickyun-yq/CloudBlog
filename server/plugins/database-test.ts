export default defineNitroPlugin(async () => {
  const db = useDatabase()

  if (import.meta.dev) {
    await db.sql`
      INSERT INTO website_info (
        website,
        logo,
        favicon,
        website_url,
        icp_number,
        icp_link,
        police_number,
        police_link,
        established_time
      )
      SELECT
        'yunmeng-garden',
        '/logo.svg',
        '/favicon.ico',
        'http://localhost:3000',
        '京ICP备2023000000号',
        'https://beian.miit.gov.cn',
        '京公网安备11000000000001号',
        'https://beian.miit.gov.cn',
        '2025'
      WHERE NOT EXISTS (SELECT 1 FROM website_info)
    `

    await db.sql`
      INSERT INTO website_info_i18n (website, title, description, copyright, locale)
      SELECT website, '云梦随记小园', '记录生活、技术与灵感的小园地', '云梦随记小园', 'zh-CN'
      FROM website_info
      ON CONFLICT (website, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        copyright = EXCLUDED.copyright
    `

    await db.sql`
      INSERT INTO website_info_i18n (website, title, description, copyright, locale)
      SELECT website, 'Yunmeng Notes Garden', 'A garden of notes on life, technology, and inspiration.', 'Yunmeng Garden', 'en-US'
      FROM website_info
      ON CONFLICT (website, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        copyright = EXCLUDED.copyright
    `

    await db.sql`
      INSERT INTO article_tags (name, en_name) VALUES
        ('人工智能', 'Artificial Intelligence'),
        ('机器学习', 'Machine Learning'),
        ('深度学习', 'Deep Learning'),
        ('自然语言处理', 'NLP'),
        ('计算机视觉', 'Computer Vision'),
        ('大数据', 'Big Data'),
        ('云计算', 'Cloud Computing'),
        ('区块链', 'Blockchain'),
        ('物联网', 'Internet of Things'),
        ('网络安全', 'Cybersecurity'),
        ('前端开发', 'Frontend Development'),
        ('后端开发', 'Backend Development')
      ON CONFLICT DO NOTHING
    `
  }

  console.log('[database] 数据表数据初始化完成')
})
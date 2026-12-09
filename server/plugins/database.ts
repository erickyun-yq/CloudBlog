export default defineNitroPlugin(async () => {
  const db = useDatabase()

  await db.sql`
    CREATE TABLE IF NOT EXISTS website_info (
      website VARCHAR(64) PRIMARY KEY,
      logo VARCHAR(28) Not NULL,
      favicon VARCHAR(28) Not NULL,
      website_url VARCHAR(255) Not NULL,
      icp_number VARCHAR(64),
      icp_link VARCHAR(255),
      police_number VARCHAR(64),
      police_link VARCHAR(255),
      established_time VARCHAR(16),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await db.sql`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_website_info_single_row ON website_info ((1))
  `

  await db.sql`
    CREATE TABLE IF NOT EXISTS website_info_i18n (
       website VARCHAR(64) NOT NULL REFERENCES website_info (website),
       title VARCHAR(64) NOT NULL,
       description VARCHAR(255),
       copyright VARCHAR(20) NOT NULL,
       locale VARCHAR(10) NOT NULL,
       PRIMARY KEY (website, locale)
    )
  `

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
        '京公网安备 11000000000001号',
        'https://beian.miit.gov.cn',
        '2025'
      WHERE NOT EXISTS (SELECT 1 FROM website_info)
    `

    await db.sql`
      INSERT INTO website_info_i18n (website, title, description, copyright, locale)
      SELECT website, '云梦随记小园', '记录生活、技术与灵感的小园地', '版权所有 云梦随记小园', 'zh-CN'
      FROM website_info
      ON CONFLICT (website, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        copyright = EXCLUDED.copyright
    `

    await db.sql`
      INSERT INTO website_info_i18n (website, title, description, copyright, locale)
      SELECT website, 'Yunmeng Notes Garden', 'A garden of notes on life, technology, and inspiration.', '© Yunmeng Garden', 'en-US'
      FROM website_info
      ON CONFLICT (website, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        copyright = EXCLUDED.copyright
    `
  }

  await db.sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(64) NOT NULL UNIQUE,
      email VARCHAR(128) NOT NULL UNIQUE,
      password_hash VARCHAR(255),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await db.sql`
    CREATE TABLE IF NOT EXISTS verify_codes (
      id SERIAL PRIMARY KEY,
      account VARCHAR(128) NOT NULL,
      code VARCHAR(16) NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await db.sql`
    CREATE INDEX IF NOT EXISTS idx_verify_codes_account ON verify_codes (account)
  `
  console.log('[database] 数据表初始化完成')
})
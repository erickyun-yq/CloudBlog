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

  await db.sql`
    CREATE TABLE IF NOT EXISTS card_blogger_i18n (
       locale VARCHAR(10) NOT NULL PRIMARY KEY,
       blogger_name VARCHAR(12) NOT NULL,
       avatar VARCHAR(28) NOT NULL,
       motto VARCHAR(64) NOT NULL,
       small_motto VARCHAR(24) NOT NULL,
       online_icon VARCHAR(64) NOT NULL,
       icons TEXT NOT NULL DEFAULT '[]',
       encouragement VARCHAR(255) NOT NULL,
       description VARCHAR(255) NOT NULL
    )
  `

  await db.sql`
    ALTER TABLE card_blogger_i18n
    ADD COLUMN IF NOT EXISTS avatar VARCHAR(28) NOT NULL DEFAULT '/avatar.webp'
  `

  await db.sql`
    ALTER TABLE card_blogger_i18n
    ADD COLUMN IF NOT EXISTS online_icon VARCHAR(64) NOT NULL DEFAULT 'noto:grimacing-face'
  `

  await db.sql`
    CREATE TABLE IF NOT EXISTS article_categories (
       id SERIAL PRIMARY KEY,
       name VARCHAR(64) NOT NULL UNIQUE,
       en_name VARCHAR(64) NOT NULL UNIQUE,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await db.sql`
    CREATE TABLE IF NOT EXISTS article_tags (
       id SERIAL PRIMARY KEY,
       name VARCHAR(64) NOT NULL UNIQUE,
       en_name VARCHAR(64) NOT NULL UNIQUE,
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )  
  `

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
})
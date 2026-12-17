// https://nuxt.com/docs/api/configuration/nuxt-config
const env = (globalThis as typeof globalThis & {
  process: { env: Record<string, string | undefined> }
}).process.env

export default defineNuxtConfig({

  modules: [
    '@formkit/auto-animate/nuxt',
    '@nuxt/ui', '@nuxt/content',
    '@nuxt/icon', '@nuxt/fonts',
    '@nuxt/image', '@nuxt/eslint',
    '@tresjs/nuxt', '@pinia/nuxt',
    '@nuxtjs/i18n',
  ],

  devtools: { enabled: true },
  css: ['~/assets/main.css'],

  content: {
    // https://content.nuxtjs.org/configuration
    database: {
      type: 'postgresql',
      url: env.CONTENT_DATABASE_URL!,
    },
    build: {
      markdown: {
        toc: {
          depth: 5,
        },
      },
    }
  },

  ui: {
    colorMode: false
  },

  runtimeConfig: {
    apiSecret: '',
    backendUrl: 'http://localhost:8082',
    redisUrl: env.REDIS_URL ?? '',
    public: {
      backendUrl: 'http://localhost:8082'
    }
  },

  routeRules: {
    // 路由规则配置，详情见https://nuxtjs.org.cn/docs/4.x/guide/concepts/rendering#route-rules
    '/': { prerender: true, appLayout: 'web' },
    '/en': { prerender: true, appLayout: 'web' },
    '/en/**': { appLayout: 'web' },
    '/admin/**': { ssr: false, appLayout: 'control' },
    '/friends': { ssr: true, appLayout: 'web' },
    '/article/**': { ssr: true, appLayout: 'article' },
    '/en/article/**': { ssr: true, appLayout: 'article' },
    '/docs/**': { isr: true, appLayout: 'docs' },
    '/en/docs/**': { isr: true, appLayout: 'docs' },
  },

  compatibilityDate: '2026-05-28',

  nitro: {
    experimental: { database: true },
    database: {
      default: {
        connector: 'postgresql',
        options: { url: env.DATABASE_URL },
      },
    },
    devDatabase: {
      default: {
        connector: 'pglite',
        options: { dataDir: '.data/pglite' },
      },
    },
    storage: {
      redis: {
        driver: 'redis',
        url: env.REDIS_URL,
        db: 3,
        base: 'gek',
      },
      cache: {
        driver: 'redis',
        url: env.REDIS_URL,
        db: 4,
        base: 'gek:cache',
        ttl: 300,
      },
    },
    devStorage: {
      redis: {
        driver: 'fs',
        base: './.data/storage/redis',
      },
      cache: {
        driver: 'fs',
        base: './.data/storage/cache',
        ttl: 300,
      },
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        '@tiptap/extension-text-align',
        'three',
      ]
    }
  },

  hooks: {
    'pages:extend'(pages) {
      for (const page of pages) {
        const file = page.file?.replace(/\\/g, '/')
        if (!file?.includes('/pages/xweb/')) {
          continue
        }

        page.path = page.path.replace(/^\/xweb(?=\/|$)/, '') || '/'
      }
    },
  },

  eslint: {
    checker: {
      eslintPath: 'eslint',
    },
    config: {
      stylistic: true,
    },
  },

  fonts: {
    provider: 'local',
    families: [
      { name: 'Alimama DongFangDaKai', global: true, provider: 'local', src: '/fonts/AlimamaDongFangDaKai-Regular.ttf' },
      { name: 'Alimama AgileVF', global: true, provider: 'local', src: '/fonts/AlimamaAgileVF-Thin.ttf' },
    ],
  },

  i18n: {
    strategy: 'prefix_except_default',
    detectBrowserLanguage: {
      useCookie: false,
    },
    locales: [
      { code: 'zh', language: 'zh-CN', name: '简体中文', file: 'zh.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' }
    ],
    defaultLocale: 'zh',
  },

  icon: {
    customCollections: [
      { prefix: 'my-icon', dir: './app/assets/icons' },
    ],
  },

  pinia: {
    storesDirs: ['./stores/**'],
  },
})

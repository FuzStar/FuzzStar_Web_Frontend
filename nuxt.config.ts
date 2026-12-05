const apiOrigin = process.env.NUXT_API_ORIGIN || 'http://localhost:8080'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: false },
  modules: ['@nuxt/ui', '@pinia/nuxt', '@vueuse/nuxt'],
  css: ['~/assets/css/main.css'],
  // 沙箱/CI 无外网：字体一律走系统字体栈，避免在线字体解析
  fonts: { families: [] },
  runtimeConfig: {
    public: {
      demo: process.env.NUXT_PUBLIC_DEMO === 'true'
    }
  },
  nitro: {
    devProxy: {
      '/api': { target: apiOrigin, changeOrigin: true },
      '/auth': { target: apiOrigin, changeOrigin: true },
      '/media': { target: apiOrigin, changeOrigin: true }
    },
    routeRules: {
      '/api/**': { proxy: `${apiOrigin}/api/**` },
      '/auth/**': { proxy: `${apiOrigin}/auth/**` },
      '/media/**': { proxy: `${apiOrigin}/media/**` }
    }
  },
  app: {
    head: {
      title: 'FuzzStar · 同频星野',
      htmlAttrs: { lang: 'zh-CN' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'FuzzStar —— 给同频毛色的一座星野。动态、兽设、论坛与共鸣，都在这里发生。' },
        { name: 'theme-color', content: '#0b0a14' }
      ]
    }
  },
  typescript: {
    strict: true
  }
})

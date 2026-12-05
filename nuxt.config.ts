const apiOrigin = process.env.NUXT_API_ORIGIN || 'http://localhost:8080'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-05',
  devtools: { enabled: false },
  modules: ['@nuxt/ui', '@pinia/nuxt', '@vueuse/nuxt'],
  css: ['~/assets/css/main.css'],
  // 沙箱/CI 无外网：字体一律走系统字体栈，避免在线字体解析
  fonts: { families: [] },
  // 昼夜主题：classSuffix 置空让 html 直接挂 dark/light 类，与自绘主题变量对齐
  colorMode: {
    preference: 'system',
    fallback: 'dark',
    classSuffix: ''
  },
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
      title: '星绒社区',
      htmlAttrs: { lang: 'zh-CN' },
      // 首帧前同步落主题类，避免「先按暗色绘制、再切亮色」触发过渡冻结
      script: [
        {
          innerHTML:
            "(function(){try{var m=localStorage.getItem('nuxt-color-mode')||'system';" +
            "if(m==='system')m=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';" +
            "document.documentElement.classList.add(m==='dark'?'dark':'light')}catch(e){document.documentElement.classList.add('dark')}})()",
          tagPosition: 'head'
        }
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '星绒社区 —— 给同频毛色的一个家。动态、兽设、论坛与共鸣，都在这里发生。' },
        { name: 'theme-color', content: '#0b0a14' }
      ]
    }
  },
  typescript: {
    strict: true
  }
})

<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <div class="relative min-h-screen">
    <SiteHeader />

    <!-- 左缘星轨刻度：大屏才出现，给页面一点观测仪式的偏心感 -->
    <div class="pointer-events-none fixed left-5 top-1/2 z-0 hidden -translate-y-1/2 2xl:block">
      <div class="flex flex-col items-center gap-4 opacity-45">
        <span class="h-16 w-px bg-gradient-to-b from-transparent to-[var(--violet)]" />
        <span class="[writing-mode:vertical-rl] text-[9px] tracking-[.42em] muted">OBSERVATORY · 35°N</span>
        <span class="h-16 w-px bg-gradient-to-t from-transparent to-[var(--amber)]" />
        <span class="dot pulse-soft" />
      </div>
    </div>

    <main class="relative mx-auto min-h-[70vh] max-w-[1320px] px-5 pb-20 pt-10 sm:px-8 lg:pt-14">
      <slot />
    </main>

    <footer class="relative border-t hairline">
      <div class="mx-auto max-w-[1320px] px-5 py-12 sm:px-8">
        <div class="star-divider mb-10">END OF TRANSMISSION</div>
        <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div class="flex items-center gap-2">
              <StarMark :size="26" />
              <span class="text-sm font-semibold tracking-[.18em]">FUZZSTAR</span>
            </div>
            <p class="mt-4 max-w-xs text-xs leading-6 muted">
              一座给同频毛色的星野。在这里，兽设、日常与讨论都拥有自己的轨道。
            </p>
          </div>
          <div>
            <div class="eyebrow mb-4">导航</div>
            <div class="flex flex-col gap-2.5 text-xs muted">
              <NuxtLink to="/" class="hover:text-[var(--paper)]">星野首页</NuxtLink>
              <NuxtLink to="/explore" class="hover:text-[var(--paper)]">发现与搜索</NuxtLink>
              <NuxtLink to="/forum" class="hover:text-[var(--paper)]">论坛版区</NuxtLink>
              <NuxtLink to="/admin" class="hover:text-[var(--paper)]">治理台</NuxtLink>
            </div>
          </div>
          <div>
            <div class="eyebrow mb-4">协议</div>
            <div class="flex flex-col gap-2.5 text-xs muted">
              <span>社区公约</span>
              <span>隐私与数据</span>
              <span>申诉流程</span>
              <span>开放平台</span>
            </div>
          </div>
          <div>
            <div class="eyebrow mb-4">观测状态</div>
            <div class="flex items-center gap-2 text-xs">
              <span class="dot pulse-soft" />
              <span class="muted">星图同步中 · {{ year }}</span>
            </div>
            <p class="mt-4 text-[10px] leading-5 muted">
              本站界面为自绘星图风格，组件基于 Nuxt UI，场景由 Three.js 实时渲染。
            </p>
          </div>
        </div>
        <div class="mt-12 flex flex-wrap justify-between gap-3 border-t hairline pt-6 text-[10px] muted">
          <span>© {{ year }} FuzzStar Observatory</span>
          <span class="font-mono tracking-widest">MADE FOR THE ONES WHO GLOW</span>
        </div>
      </div>
    </footer>
  </div>
</template>

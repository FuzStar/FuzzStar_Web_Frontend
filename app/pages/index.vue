<script setup lang="ts">
import type { FeedItem, SectionView } from '~/types/api'
import { demoPosts, demoSections, demoTopics, demoFallbackEnabled } from '~/composables/useDemo'

const auth = useAuthStore()
const router = useRouter()
const toast = useToast()
const posts = ref<FeedItem[]>([])
const sections = ref<SectionView[]>([])
const loading = ref(true)
const tab = ref<'latest' | 'hot'>('latest')
const cursor = ref('0')
const demoMode = ref(false)
const loadError = ref('')
const clock = ref('')

const stats = [
  { label: '在线兽友', value: '1,284', color: 'var(--mint)' },
  { label: '今日信号', value: '3,092', color: 'var(--amber)' },
  { label: '开放版区', value: '24', color: 'var(--violet)' }
]

const trendingTags = [
  { tag: '兽设设定', count: 238, tone: 'violet' },
  { tag: '深夜茶室', count: 176, tone: 'amber' },
  { tag: '手作耳饰', count: 94, tone: 'mint' },
  { tag: '城市兽聚', count: 71, tone: 'rose' }
]

function updateClock() {
  clock.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

async function loadPosts(reset = false) {
  loading.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    const data = await get<FeedItem[]>(tab.value === 'hot' ? '/api/feed/hot' : '/api/feed', {
      cursor: cursor.value
    })
    posts.value = reset ? data : [...posts.value, ...data]
    const last = data.at(-1)
    cursor.value = tab.value === 'hot'
      ? (last ? `${last.score}:${last.postId}` : '0')
      : String(last?.postId ?? 0)
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      posts.value = demoPosts
      demoMode.value = true
      cursor.value = '0'
    } else {
      posts.value = []
      demoMode.value = false
      cursor.value = '0'
      loadError.value = (error as Error).message || '动态加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

async function loadSections() {
  try {
    const { get } = useApi()
    sections.value = await get<SectionView[]>('/api/forum/sections')
  } catch {
    sections.value = demoFallbackEnabled() ? demoSections : []
  }
}

watch(tab, () => loadPosts(true))

async function onLike(post: FeedItem) {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能回应', color: 'warning' })
    return
  }
  try {
    const { post: send } = useApi()
    const res = await send<{ liked: boolean, count: number }>(`/api/posts/${post.postId}/like`)
    post.likeCount = res.count
    toast.add({ title: res.liked ? '已点亮共鸣' : '已收回共鸣', color: 'success' })
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  }
}

async function onReact({ post, emoji }: { post: FeedItem, emoji: string }) {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能回应', color: 'warning' })
    return
  }
  try {
    const { post: send } = useApi()
    const res = await send<{ reactions: Record<string, number>, myReaction: string | null }>(
      `/api/posts/${post.postId}/reactions`, { emoji })
    post.reactions = res.reactions
    post.myReaction = res.myReaction
  } catch (error) {
    toast.add({ title: '回应失败', description: (error as Error).message, color: 'error' })
  }
}

let clockTimer: number | undefined

onMounted(() => {
  auth.hydrate()
  loadPosts(true)
  loadSections()
  updateClock()
  clockTimer = window.setInterval(updateClock, 1000)
})

onBeforeUnmount(() => {
  if (clockTimer) window.clearInterval(clockTimer)
})
</script>

<template>
  <div class="space-y-16">
    <!-- 观测窗：手绘式左右不对称布局 -->
    <section class="grid items-stretch gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(380px,.86fr)]">
      <div class="flex flex-col justify-center py-4 drift-in">
        <div class="flex items-center gap-3">
          <span class="eyebrow">SIGNAL 001 / 星绒社区</span>
          <span class="h-px w-14 bg-[var(--hair-strong)]" />
          <span class="font-mono text-[10px] muted mono-num">{{ clock }}</span>
        </div>

        <h1 class="display mt-7 text-[clamp(2.9rem,6vw,5.4rem)]">
          在星绒，<br>
          遇见<span class="display-italic">同频</span>的<br>
          毛色。
        </h1>

        <p class="mt-7 max-w-lg text-[14px] leading-[1.9] muted">
          这里不是又一个信息流。每一条动态、每一个兽设、每一场讨论，
          都是一颗有自己轨道的星。慢一点看，总会遇见懂你的人。
        </p>

        <div class="mt-9 flex flex-wrap items-center gap-4">
          <UButton size="lg" @click="auth.isLogged ? router.push('/forum') : router.push('/register')">
            开始探索 <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
          </UButton>
          <NuxtLink to="/explore" class="text-xs muted hover:text-[var(--paper)] underline underline-offset-4 decoration-[var(--hair-strong)]">
            搜索一个人 →
          </NuxtLink>
        </div>

        <div class="mt-12 flex flex-wrap gap-8 border-t hairline pt-6">
          <div v-for="s in stats" :key="s.label">
            <div class="font-mono text-xl tracking-tight" :style="{ color: s.color }">{{ s.value }}</div>
            <div class="mt-1 text-[10px] tracking-widest muted">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <div class="relative min-h-[420px] overflow-hidden rounded-[4px_28px_4px_28px] border hairline bg-[#0d0b1b]/80 shadow-[0_30px_90px_rgba(0,0,0,.45)]">
        <AuroraField />
        <div class="pointer-events-none absolute inset-0 opacity-[.18] [background-image:repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(255,255,255,.08)_4px)]" />
        <div class="absolute left-5 top-5 flex items-center gap-2 chip !text-[9px]">
          <span class="dot pulse-soft" /> LIVE · 星图观测窗
        </div>
        <div class="absolute right-5 top-5 text-right font-mono text-[9px] leading-4 muted mono-num">
          <div>RA 17h 45m</div><div>DEC −29° 00′</div><div>Z = 1.37</div>
        </div>
        <div class="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
          <div>
            <div class="eyebrow mb-1">NOW ORBITING</div>
            <div class="display text-2xl">星绒社区 / 广场</div>
          </div>
          <div class="chip chip--mint !text-[9px]">点击星图产生脉冲</div>
        </div>
      </div>
    </section>

    <!-- 频道入口：非等宽栅格 -->
    <section>
      <div class="mb-6 flex items-end justify-between gap-4">
        <div>
          <div class="eyebrow">CHANNELS / 轨道入口</div>
          <h2 class="display mt-2 text-3xl">先去哪里看看？</h2>
        </div>
        <NuxtLink to="/forum" class="text-[11px] muted hover:text-[var(--amber)]">全部版区 →</NuxtLink>
      </div>

      <div class="grid gap-4 md:grid-cols-12">
        <NuxtLink
          v-for="(section, i) in sections.slice(0, 4)"
          :key="section.id"
          :to="`/forum?section=${section.id}`"
          class="ink-panel tactile group relative overflow-hidden p-5"
          :class="[
            i === 0 ? 'md:col-span-5 md:row-span-2 min-h-[210px]' : 'md:col-span-7',
            i % 2 === 0 ? '' : 'ink-panel--flip'
          ]"
        >
          <div class="flex items-start justify-between">
            <span class="font-mono text-[10px] muted">0{{ i + 1 }}</span>
            <UIcon name="i-lucide-arrow-up-right" class="h-4 w-4 muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <div class="mt-8">
            <h3 class="display text-2xl">{{ section.name }}</h3>
            <p class="mt-2 text-[11px] leading-5 muted">{{ section.description }}</p>
            <p class="mt-4 font-mono text-[10px] text-[var(--amber)]/80 mono-num">{{ section.topicCount }} 条轨道</p>
          </div>
          <div class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-[var(--violet)]/10" />
        </NuxtLink>
      </div>
    </section>

    <!-- 主体：动态流 + 观测侧栏 -->
    <section class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div class="min-w-0 space-y-5">
        <div class="flex flex-wrap items-center gap-4">
          <h2 class="display text-3xl">今日星流</h2>
          <div class="flex gap-1 rounded-full border hairline p-1">
            <button
              v-for="item in [{ k: 'latest', label: '最新' }, { k: 'hot', label: '热门' }]"
              :key="item.k"
              class="rounded-full px-3 py-1 text-[11px] transition-colors"
              :class="tab === item.k ? 'bg-[var(--veil-strong)] text-[var(--paper)]' : 'muted'"
              @click="tab = item.k"
            >{{ item.label }}</button>
          </div>
          <span v-if="demoMode" class="chip chip--amber !text-[9px]">后端离线 · 展示演示内容</span>
        </div>

        <Composer @created="loadPosts(true)" />

        <div v-if="loading && !posts.length" class="space-y-4">
          <div v-for="i in 3" :key="i" class="h-40 animate-pulse rounded-2xl border hairline bg-[var(--veil)]" />
        </div>

        <PostCard
          v-for="(post, i) in posts"
          :key="post.postId"
          :post="post"
          :index="i"
          :demo="demoMode"
          @like="onLike"
          @react="onReact"
          @comment="router.push(`/post/${$event.postId}`)"
        />

        <div v-if="posts.length && cursor !== '0'" class="pt-2 text-center">
          <UButton variant="outline" color="primary" :loading="loading" @click="loadPosts()">继续接收信号</UButton>
        </div>
        <div v-else-if="!posts.length && !loading" class="ink-panel px-6 py-14 text-center muted text-sm">
          {{ loadError || '社区暂时安静。成为第一个发出声音的人吧。' }}
        </div>
      </div>

      <aside class="space-y-6">
        <div class="ink-panel ink-panel--flip px-5 py-6">
          <div class="eyebrow mb-5">TRENDING / 今日星象</div>
          <div class="space-y-4">
            <div v-for="(t, i) in trendingTags" :key="t.tag" class="flex items-center gap-3">
              <span class="font-mono text-[10px] muted">0{{ i + 1 }}</span>
              <span class="text-[12px]">#{{ t.tag }}</span>
              <span class="flex-1" />
              <span class="text-[10px] muted mono-num">{{ t.count }}</span>
            </div>
          </div>
        </div>

        <div class="ink-panel px-5 py-6">
          <div class="eyebrow mb-5">KEEPERS / 值班观测员</div>
          <div class="space-y-4">
            <div v-for="p in demoTopics.slice(0, 3)" :key="p.id" class="flex items-center gap-3">
              <UserBubble :name="p.username" :nickname="p.nickname" size="sm" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-[11px]">{{ p.nickname }}</div>
                <div class="text-[9px] muted">@{{ p.username }}</div>
              </div>
              <span class="dot" />
            </div>
          </div>
          <div class="mt-5 border-t hairline pt-4 text-[10px] muted">他们正在回答社区里的问题。</div>
        </div>

        <div class="ink-panel ink-panel--notch px-5 py-6">
          <div class="eyebrow mb-4">PULSE / 社区脉搏</div>
          <div class="h-16 flex items-end gap-1">
            <span v-for="i in 24" :key="i" class="flex-1 rounded-t-sm bg-gradient-to-t from-[var(--violet)]/20 to-[var(--mint)]/70"
              :style="{ height: `${22 + Math.abs(Math.sin(i * 1.7)) * 70}%` }" />
          </div>
          <div class="mt-3 flex justify-between font-mono text-[9px] muted"><span>00:00</span><span>NOW</span></div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { SearchResp } from '~/types/api'
import { demoFallbackEnabled } from '~/composables/useDemo'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const q = ref(String(route.query.q ?? ''))
const type = ref('all')
const results = ref<SearchResp>({ topics: [], replies: [], posts: [] })
const loading = ref(false)
const searched = ref(false)
const demoMode = ref(false)
const loadError = ref('')
const limit = ref(20)

const demoResults: SearchResp = {
  topics: [
    { id: 9001, sectionId: 2, title: '你们怎么处理兽设的「第二性格」？', excerpt: '最近在整理旧设定，发现同一只兽在不同上下文里会呈现完全不同的气质……', tags: ['设定', '讨论'], authorId: 101, authorName: 'moss_fox', score: 8.42 },
    { id: 9003, sectionId: 3, title: '深夜茶室｜来交换一张你最满意的兽设吧', excerpt: '规则很简单：贴一张图，说一句为什么喜欢它。', tags: ['交流'], authorId: 102, authorName: 'ink_wolf', score: 6.18 }
  ],
  replies: [
    { id: 7701, topicId: 9001, floorNo: 12, excerpt: '我会把第二性格想象成尾巴尖的颜色，只有在夜里才显现。', authorId: 104, authorName: 'night_owl', score: 4.9 }
  ],
  posts: [
    { id: 8801, excerpt: '凌晨四点的城郊湿地，芦苇尖上结了一层薄霜……', authorId: 101, authorName: 'moss_fox', score: 3.7 }
  ]
}

const typeTabs = [
  { key: 'all', label: '全部信号' },
  { key: 'topic', label: '主题' },
  { key: 'reply', label: '回复' },
  { key: 'post', label: '动态' }
]

function segments(text: string) {
  const key = q.value.trim()
  if (!key) return [{ text, hit: false }]
  const lower = text.toLowerCase()
  const target = key.toLowerCase()
  const out: Array<{ text: string, hit: boolean }> = []
  let from = 0
  let idx = lower.indexOf(target, from)
  while (idx !== -1) {
    if (idx > from) out.push({ text: text.slice(from, idx), hit: false })
    out.push({ text: text.slice(idx, idx + key.length), hit: true })
    from = idx + key.length
    idx = lower.indexOf(target, from)
  }
  if (from < text.length) out.push({ text: text.slice(from), hit: false })
  return out
}

async function search() {
  if (!q.value.trim()) return
  loading.value = true
  searched.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    const data = await get<SearchResp>('/api/search', {
      q: q.value.trim(),
      ...(type.value !== 'all' ? { type: type.value } : {}),
      limit: limit.value
    })
    results.value = data
    demoMode.value = false
    router.replace({ query: { q: q.value.trim() } })
  } catch (error) {
    if (demoFallbackEnabled()) {
      results.value = demoResults
      demoMode.value = true
    } else {
      results.value = { topics: [], replies: [], posts: [] }
      demoMode.value = false
      loadError.value = (error as Error).message || '搜索失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

watch(type, () => { if (searched.value) search() })

onMounted(() => { auth.hydrate(); if (q.value) search() })
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="text-center">
      <div class="eyebrow">DEEP SCAN / 深空检索</div>
      <h1 class="display mt-3 text-5xl">找回那颗<span class="display-italic">星</span></h1>
      <p class="mt-4 text-xs muted">主题、回复与动态都在索引里。试试一个设定名，或一句只说了一半的话。</p>
    </div>

    <form class="mt-10 flex flex-col gap-3 sm:flex-row" @submit.prevent="search">
      <div class="relative flex-1">
        <UIcon name="i-lucide-search" class="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 muted" />
        <input
          v-model="q"
          autofocus
          placeholder="输入关键词，按 Enter 开始扫描……"
          class="h-14 w-full rounded-[18px_4px_18px_18px] border hairline bg-[var(--veil)] pl-12 pr-4 text-sm outline-none transition-colors focus:border-[var(--violet)]/60"
        >
      </div>
      <UButton type="submit" size="lg" :loading="loading">搜索社区</UButton>
    </form>

    <div class="mt-6 flex flex-wrap items-center gap-2">
      <button
        v-for="t in typeTabs"
        :key="t.key"
        class="rounded-full border px-4 py-1.5 text-[11px] transition-colors"
        :class="type === t.key ? 'border-[var(--violet)]/50 bg-[var(--violet)]/10 text-[var(--paper)]' : 'hairline muted hover:text-[var(--paper)]'"
        @click="type = t.key"
      >{{ t.label }}</button>
      <span class="flex-1" />
      <span v-if="demoMode" class="chip chip--amber !text-[9px]">演示结果</span>
    </div>

    <div v-if="!searched" class="mt-16 grid gap-4 sm:grid-cols-3">
      <div class="ink-panel px-5 py-6">
        <div class="eyebrow mb-3">01 / 怎么搜</div>
        <p class="text-xs leading-6 muted">输入完整句子也可以。索引会分词匹配标题与正文，中文同样适用。</p>
      </div>
      <div class="ink-panel ink-panel--flip px-5 py-6">
        <div class="eyebrow mb-3">02 / 找什么</div>
        <p class="text-xs leading-6 muted">兽设名字、配色、活动地点、某条讨论里的片段——它们都留下了轨迹。</p>
      </div>
      <div class="ink-panel px-5 py-6">
        <div class="eyebrow mb-3">03 / 去哪里</div>
        <p class="text-xs leading-6 muted">结果按相关度排序，点击即可跳回原来的星轨继续阅读。</p>
      </div>
    </div>

    <div v-else class="mt-12 space-y-10">
      <div v-if="loadError" class="ink-panel px-6 py-12 text-center text-xs muted">{{ loadError }}</div>
      <section v-if="results.topics.length && (type === 'all' || type === 'topic')">
        <div class="star-divider mb-5">TOPICS · {{ results.topics.length }}</div>
        <div class="space-y-3">
          <NuxtLink
            v-for="t in results.topics"
            :key="t.id"
            :to="`/forum/topic/${t.id}`"
            class="ink-panel tactile block px-5 py-5"
          >
            <div class="flex items-start gap-4">
              <span class="font-mono text-[10px] muted mono-num">{{ t.score.toFixed(1) }}</span>
              <div class="min-w-0">
                <h3 class="text-sm font-medium"><span v-for="(s, i) in segments(t.title)" :key="i" :class="s.hit ? 'text-[var(--amber)]' : ''">{{ s.text }}</span></h3>
                <p class="mt-2 line-clamp-2 text-xs leading-6 muted">
                  <span v-for="(s, i) in segments(t.excerpt)" :key="i" :class="s.hit ? 'text-[var(--violet)]' : ''">{{ s.text }}</span>
                </p>
                <div class="mt-3 flex gap-2 text-[10px] muted">
                  <span>@{{ t.authorName }}</span>
                  <span v-for="tag in t.tags" :key="tag" class="text-[var(--violet)]/70">#{{ tag }}</span>
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>

      <section v-if="results.replies.length && (type === 'all' || type === 'reply')">
        <div class="star-divider mb-5">REPLIES · {{ results.replies.length }}</div>
        <NuxtLink
          v-for="r in results.replies"
          :key="r.id"
          :to="`/forum/topic/${r.topicId}`"
          class="ink-panel ink-panel--flip mb-3 block px-5 py-4 text-xs leading-6"
        >
          <span class="mr-3 font-mono text-[10px] muted">#{{ r.floorNo }}</span>
          <span v-for="(s, i) in segments(r.excerpt)" :key="i" :class="s.hit ? 'text-[var(--amber)]' : ''">{{ s.text }}</span>
          <span class="mt-2 block text-[10px] muted">@{{ r.authorName }} · 相关度 {{ r.score.toFixed(1) }}</span>
        </NuxtLink>
      </section>

      <section v-if="results.posts.length && (type === 'all' || type === 'post')">
        <div class="star-divider mb-5">SIGNALS · {{ results.posts.length }}</div>
        <NuxtLink
          v-for="p in results.posts"
          :key="p.id"
          :to="`/post/${p.id}`"
          class="ink-panel mb-3 block px-5 py-4 text-xs leading-6"
        >
          <span v-for="(s, i) in segments(p.excerpt)" :key="i" :class="s.hit ? 'text-[var(--mint)]' : ''">{{ s.text }}</span>
          <span class="mt-2 block text-[10px] muted">@{{ p.authorName }} · 相关度 {{ p.score.toFixed(1) }}</span>
        </NuxtLink>
      </section>

      <div v-if="!results.topics.length && !results.replies.length && !results.posts.length" class="ink-panel px-6 py-16 text-center">
        <div class="display text-2xl">这片星域暂时没有回响</div>
        <p class="mt-3 text-xs muted">换一个关键词，或者去论坛里慢慢逛。</p>
      </div>
    </div>
  </div>
</template>

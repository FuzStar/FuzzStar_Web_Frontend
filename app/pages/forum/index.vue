<script setup lang="ts">
import type { SectionView, TopicSummary } from '~/types/api'
import { demoSections, demoTopics, demoFallbackEnabled } from '~/composables/useDemo'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToast()
const sections = ref<SectionView[]>([])
const topics = ref<TopicSummary[]>([])
const active = ref(Number(route.query.section ?? 0))
const loading = ref(true)
const demoMode = ref(false)
const loadError = ref('')
const showCreate = ref(false)
const form = reactive({ sectionId: 0, title: '', content: '', tags: '' })

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    sections.value = await get<SectionView[]>('/api/forum/sections')
    const pages = await Promise.all(sections.value.map(s =>
      get<{ pinned: TopicSummary[], items: TopicSummary[] }>(`/api/forum/sections/${s.id}/topics`).catch(() => ({ pinned: [], items: [] }))
    ))
    topics.value = pages.flatMap(p => [...p.pinned, ...p.items]).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      sections.value = demoSections
      topics.value = demoTopics
      demoMode.value = true
    } else {
      sections.value = []
      topics.value = []
      demoMode.value = false
      loadError.value = (error as Error).message || '论坛加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => active.value
  ? topics.value.filter(t => t.sectionId === active.value)
  : topics.value)

const activeName = computed(() => sections.value.find(s => s.id === active.value)?.name || '全部轨道')

function selectSection(id: number) {
  active.value = id
  router.replace({ query: id ? { section: String(id) } : {} })
}

async function createTopic() {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能发主题', color: 'warning' })
    return
  }
  if (!form.sectionId || !form.title.trim() || !form.content.trim()) return
  try {
    const { post } = useApi()
    const created = await post<{ id: number }>('/api/forum/topics', {
      sectionId: form.sectionId,
      title: form.title.trim(),
      contentMd: form.content.trim(),
      tags: form.tags.split(/[,，\s]+/).filter(Boolean).slice(0, 5)
    })
    showCreate.value = false
    form.title = ''
    form.content = ''
    form.tags = ''
    await load()
    await router.push(`/forum/topic/${created.id}`)
  } catch (error) {
    toast.add({ title: '发布失败', description: (error as Error).message, color: 'error' })
  }
}

onMounted(() => {
  auth.hydrate()
  form.sectionId = active.value || demoSections[0]!.id
  load()
})
</script>

<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <div class="eyebrow">CONSTELLATION / 版区星图</div>
        <h1 class="display mt-3 text-5xl">找到你的<span class="display-italic">轨道</span></h1>
        <p class="mt-3 text-xs muted">每个版区是一组共同的话题。选择一个，或者先看看全站的最新动态。</p>
      </div>
      <UButton @click="showCreate = true">
        <UIcon name="i-lucide-plus" class="h-4 w-4" /> 发起主题
      </UButton>
    </header>

    <div class="mt-10 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside>
        <div class="ink-panel ink-panel--flip px-4 py-5">
          <div class="eyebrow mb-4 px-2">SECTIONS</div>
          <button
            class="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors"
            :class="active === 0 ? 'bg-[var(--veil-strong)] text-[var(--paper)]' : 'muted hover:bg-[var(--veil)]'"
            @click="selectSection(0)"
          >
            <span class="font-mono text-[10px] opacity-55">00</span>
            <span class="flex-1">全部轨道</span>
            <span class="font-mono text-[10px] opacity-55">{{ topics.length }}</span>
          </button>
          <button
            v-for="(s, i) in sections"
            :key="s.id"
            class="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors"
            :class="active === s.id ? 'bg-[var(--veil-strong)] text-[var(--paper)]' : 'muted hover:bg-[var(--veil)]'"
            @click="selectSection(s.id)"
          >
            <span class="font-mono text-[10px] opacity-55">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="flex-1 truncate">{{ s.name }}</span>
            <span class="font-mono text-[10px] opacity-55">{{ s.topicCount }}</span>
          </button>
        </div>
        <div class="mt-4 ink-panel px-5 py-5">
          <div class="eyebrow mb-3">CURRENT</div>
          <div class="display text-xl">{{ activeName }}</div>
          <p class="mt-3 text-[10px] leading-5 muted">主题按最后回复时间排列。置顶与已解决的主题会优先显示。</p>
        </div>
      </aside>

      <section class="min-w-0">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="display text-2xl">{{ activeName }}</h2>
          <span v-if="demoMode" class="chip chip--amber !text-[9px]">演示数据</span>
        </div>
        <div class="ink-panel ink-panel--notch overflow-hidden">
          <div class="grid grid-cols-[auto_1fr_auto] gap-4 border-b hairline px-6 py-3 text-[9px] tracking-[.2em] muted">
            <span>NO.</span><span>主题 / 最后活动</span><span class="hidden sm:block">活跃度</span>
          </div>
          <div v-if="loading" class="space-y-3 p-6">
            <div v-for="i in 5" :key="i" class="h-12 animate-pulse rounded-lg bg-[var(--veil)]" />
          </div>
          <TopicRow v-for="(t, i) in filtered" :key="t.id" :topic="t" :index="i" />
          <div v-if="!filtered.length && !loading" class="px-6 py-16 text-center text-xs muted">
            {{ loadError || '这条轨道还没有人留下痕迹。' }}
          </div>
        </div>
      </section>
    </div>

    <UModal v-model:open="showCreate">
      <div class="p-6">
        <div class="eyebrow mb-2">NEW ORBIT</div>
        <h3 class="display text-2xl">发起一个新主题</h3>
        <div class="mt-6 space-y-4">
          <div>
            <label class="mb-1.5 block text-[11px] muted">版区</label>
            <select v-model.number="form.sectionId" class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none">
              <option v-for="s in sections" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-[11px] muted">标题</label>
            <input v-model="form.title" maxlength="100" placeholder="给这条轨道起个名字"
              class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none focus:border-[var(--violet)]/60">
          </div>
          <div>
            <label class="mb-1.5 block text-[11px] muted">正文（Markdown 原文）</label>
            <textarea v-model="form.content" rows="6" placeholder="写下你想说的……"
              class="w-full resize-none rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs leading-6 outline-none focus:border-[var(--violet)]/60" />
          </div>
          <div>
            <label class="mb-1.5 block text-[11px] muted">标签（逗号分隔，最多 5 个）</label>
            <input v-model="form.tags" placeholder="设定, 讨论" class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none">
          </div>
        </div>
        <div class="mt-7 flex justify-end gap-3">
          <UButton variant="ghost" color="neutral" @click="showCreate = false">取消</UButton>
          <UButton :disabled="!form.title.trim() || !form.content.trim()" @click="createTopic">发布主题</UButton>
        </div>
      </div>
    </UModal>
  </div>
</template>

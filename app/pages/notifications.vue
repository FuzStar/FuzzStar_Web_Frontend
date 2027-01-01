<script setup lang="ts">
import type { NotificationView } from '~/types/api'
import { demoNotifications, demoFallbackEnabled } from '~/composables/useDemo'

const auth = useAuthStore()
const toast = useToast()
const items = ref<NotificationView[]>([])
const loading = ref(true)
const demoMode = ref(false)
const loadError = ref('')
const filter = ref<'all' | 'unread'>('all')

const icon: Record<string, string> = {
  system: 'i-lucide-info',
  reply: 'i-lucide-message-square',
  comment: 'i-lucide-message-circle',
  like: 'i-lucide-heart',
  mention: 'i-lucide-at-sign',
  reaction: 'i-lucide-sparkles',
  report_result: 'i-lucide-shield'
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    items.value = await get<NotificationView[]>('/api/notifications')
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      items.value = demoNotifications
      demoMode.value = true
    } else {
      items.value = []
      demoMode.value = false
      loadError.value = (error as Error).message || '通知加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

async function markRead(id: number) {
  const item = items.value.find(n => n.id === id)
  if (!item || item.read) return
  try {
    const { post } = useApi()
    await post(`/api/notifications/${id}/read`)
    item.read = true
  } catch { /* 忽略 */ }
}

async function markAll() {
  try {
    const { post } = useApi()
    await post('/api/notifications/read-all')
    items.value.forEach(n => { n.read = true })
    toast.add({ title: '已全部标记为已读', color: 'success' })
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  }
}

const visible = computed(() => filter.value === 'unread' ? items.value.filter(n => !n.read) : items.value)

function safeNotificationLink(link?: string | null) {
  if (typeof link !== 'string') return '/notifications'
  if (!link.startsWith('/') || link.startsWith('//') || link.length > 512 || /[\u0000-\u001f\u007f\\]/.test(link)) {
    return '/notifications'
  }
  return link
}

onMounted(() => { auth.hydrate(); load() })
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <header class="flex flex-wrap items-end justify-between gap-5">
      <div>
        <div class="eyebrow">SIGNALS / 信号中心</div>
        <h1 class="display mt-3 text-5xl">收到的<span class="display-italic">回声</span></h1>
        <p class="mt-3 text-xs muted">有人回应了你，或者社区有话要说。</p>
      </div>
      <div class="flex gap-2">
        <button
          v-for="f in [{ k: 'all', label: '全部' }, { k: 'unread', label: '未读' }]"
          :key="f.k"
          class="rounded-full border px-4 py-1.5 text-[11px]"
          :class="filter === f.k ? 'border-[var(--violet)]/50 bg-[var(--violet)]/10' : 'hairline muted'"
          @click="filter = f.k as 'all' | 'unread'"
        >{{ f.label }}</button>
        <UButton variant="ghost" color="neutral" size="sm" @click="markAll">全部已读</UButton>
      </div>
    </header>

    <div class="mt-10 space-y-3">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-xl bg-[var(--veil)]" />
      </div>
      <template v-else>
        <div v-if="loadError" class="ink-panel px-6 py-12 text-center text-xs muted">{{ loadError }}</div>
        <NuxtLink
          v-for="n in visible"
          :key="n.id"
          :to="safeNotificationLink(n.link)"
          class="ink-panel flex items-start gap-4 px-5 py-4 tactile"
          :class="n.id % 2 === 0 ? 'ink-panel--flip' : ''"
          @click="markRead(n.id)"
        >
          <span
            class="grid h-9 w-9 shrink-0 place-items-center rounded-full border"
            :class="n.read ? 'hairline muted' : 'border-[var(--amber)]/40 text-[var(--amber)] bg-[var(--amber)]/8'"
          >
            <UIcon :name="icon[n.type] || 'i-lucide-bell'" class="h-4 w-4" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] leading-6" :class="n.read ? 'muted' : 'text-[var(--paper)]'">{{ n.content }}</p>
            <p class="mt-1 font-mono text-[10px] muted mono-num">{{ relativeTime(n.createdAt) }}</p>
          </div>
          <span v-if="!n.read" class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--amber)] shadow-[0_0_8px_var(--amber)]" />
        </NuxtLink>
        <div v-if="!visible.length" class="ink-panel px-6 py-16 text-center text-xs muted">
          社区暂时安静。还没有新的回声。
        </div>
        <div v-if="demoMode" class="pt-4 text-center"><span class="chip chip--amber">演示数据</span></div>
      </template>
    </div>
  </div>
</template>

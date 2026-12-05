<script setup lang="ts">
import type { SectionView, TopicSummary } from '~/types/api'
import { P, useAdmin } from '~/composables/useAdmin'
import { relativeTime } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const sections = ref<SectionView[]>([])
const sectionId = ref(0)
const pinned = ref<TopicSummary[]>([])
const items = ref<TopicSummary[]>([])
const loading = ref(false)
const busyId = ref(0)
const keyword = ref('')

const all = computed(() => [...pinned.value, ...items.value])
const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return all.value
  return all.value.filter(t => [t.id, t.title, t.username, t.nickname, ...t.tags]
    .some(v => String(v ?? '').toLowerCase().includes(kw)))
})

async function loadSections() {
  try {
    sections.value = await admin.call<SectionView[]>('/api/admin/forum/sections')
    if (!sectionId.value && sections.value.length) sectionId.value = sections.value[0].id
  } catch (error) {
    toast.add({ title: '版区加载失败', description: (error as Error).message, color: 'error' })
  }
}

async function loadTopics() {
  if (!sectionId.value) return
  loading.value = true
  try {
    const data = await admin.call<{ pinned: TopicSummary[], items: TopicSummary[], nextCursor: string }>(
      `/api/forum/sections/${sectionId.value}/topics`)
    pinned.value = data.pinned || []
    items.value = data.items || []
  } catch (error) {
    toast.add({ title: '主题加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
}

async function setFlag(topic: TopicSummary, flag: 'pin' | 'lock', value: boolean) {
  busyId.value = topic.id
  try {
    await admin.call(`/api/admin/forum/topics/${topic.id}/${flag}`, 'PUT', { value })
    toast.add({ title: flag === 'pin' ? (value ? '已置顶' : '已取消置顶') : (value ? '已锁定' : '已解锁'), color: 'success' })
    await loadTopics()
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  } finally {
    busyId.value = 0
  }
}

watch(sectionId, () => loadTopics())
onMounted(async () => {
  await loadSections()
  await loadTopics()
})
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="FORUM / 主题审核"
      title="主题审核"
      description="按版区巡检主题，置顶重要内容或锁定争议话题。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="loadTopics">刷新</UButton>
      </template>
    </AdminPageHeader>

    <AdminPanel class="admin-panel--flush">
      <template #header>
        <div class="admin-toolbar w-full">
          <select v-model.number="sectionId" class="admin-form-select !w-48">
            <option v-for="s in sections" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
          <input v-model="keyword" class="admin-form-input ml-auto !w-56" placeholder="筛选本页主题">
        </div>
      </template>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>主题</th><th>作者</th><th>回复</th><th>标记</th><th>更新时间</th><th class="text-right">操作</th></tr></thead>
          <tbody>
            <tr v-for="t in filtered" :key="t.id">
              <td class="max-w-[320px]">
                <NuxtLink :to="`/forum/topic/${t.id}`" class="block truncate text-[11px] hover:text-[var(--violet)]">{{ t.title }}</NuxtLink>
                <div class="mt-1 flex gap-1"><span v-for="tag in t.tags.slice(0, 3)" :key="tag" class="chip !py-0 !text-[8px]">{{ tag }}</span></div>
              </td>
              <td class="text-[10px] muted">{{ t.nickname || t.username }}</td>
              <td class="mono-num text-[10px] muted">{{ t.replyCount }}</td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <span v-if="t.pinned" class="chip chip--amber !py-0.5 !text-[9px]">置顶</span>
                  <span v-if="t.locked" class="chip chip--rose !py-0.5 !text-[9px]">锁定</span>
                  <span v-if="t.solved" class="chip chip--mint !py-0.5 !text-[9px]">已解决</span>
                </div>
              </td>
              <td class="text-[10px] muted">{{ relativeTime(t.lastReplyAt || t.createdAt) }}</td>
              <td class="text-right">
                <div class="flex justify-end gap-2">
                  <UButton v-if="admin.can(P.topicPin)" size="xs" variant="ghost" color="neutral" :loading="busyId === t.id" @click="setFlag(t, 'pin', !t.pinned)">{{ t.pinned ? '取消置顶' : '置顶' }}</UButton>
                  <UButton v-if="admin.can(P.topicLock)" size="xs" variant="outline" :color="t.locked ? 'success' : 'error'" :loading="busyId === t.id" @click="setFlag(t, 'lock', !t.locked)">{{ t.locked ? '解锁' : '锁定' }}</UButton>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="py-16 text-center text-[11px] muted">{{ loading ? '加载中…' : '当前版区没有主题。' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>
  </div>
</template>

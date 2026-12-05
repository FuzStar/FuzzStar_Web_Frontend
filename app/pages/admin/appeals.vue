<script setup lang="ts">
import type { AdminAppeal } from '~/types/api'
import { useAdmin } from '~/composables/useAdmin'
import { appealStatus, relativeTime } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const rows = ref<AdminAppeal[]>([])
const status = ref<number | null>(0)
const keyword = ref('')
const loading = ref(false)
const cursor = ref(0)
const cursorStack = ref<number[]>([])
const pageSize = 20
const hasMore = computed(() => rows.value.length >= pageSize)

const handleOpen = ref(false)
const current = ref<AdminAppeal | null>(null)
const handleResult = ref(1)
const handleNote = ref('')
const busy = ref(false)

const tabs = [
  { label: '待复核', value: 0 },
  { label: '已通过', value: 1 },
  { label: '已驳回', value: 2 },
  { label: '全部', value: null }
]

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return rows.value
  return rows.value.filter(a => [a.id, a.userId, a.description].some(v => String(v ?? '').toLowerCase().includes(kw)))
})

async function load(reset = false) {
  if (reset) {
    cursor.value = 0
    cursorStack.value = []
  }
  loading.value = true
  try {
    const query = new URLSearchParams()
    if (status.value !== null) query.set('status', String(status.value))
    if (cursor.value) query.set('cursor', String(cursor.value))
    const suffix = query.toString() ? `?${query}` : ''
    rows.value = await admin.call<AdminAppeal[]>(`/api/admin/appeals${suffix}`)
  } catch (error) {
    toast.add({ title: '申诉列表加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
}

function changeStatus(value: number | null) {
  status.value = value
}

function nextPage() {
  if (!rows.value.length || !hasMore.value) return
  cursorStack.value.push(cursor.value)
  cursor.value = rows.value[rows.value.length - 1].id
  load()
}

function prevPage() {
  cursor.value = cursorStack.value.pop() ?? 0
  load()
}

function openHandle(row: AdminAppeal) {
  current.value = row
  handleResult.value = 1
  handleNote.value = ''
  handleOpen.value = true
}

async function submitHandle() {
  if (!current.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/appeals/${current.value.id}/handle`, 'POST', {
      result: handleResult.value,
      note: handleNote.value.trim() || null
    })
    toast.add({ title: handleResult.value === 1 ? '申诉通过，封禁已解除' : '申诉已驳回', color: 'success' })
    handleOpen.value = false
    await load(true)
    await admin.loadConsole(true)
  } catch (error) {
    toast.add({ title: '复核失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

watch(status, () => load(true))
onMounted(() => load(true))
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="MODERATION / 申诉复核"
      title="申诉复核"
      description="封禁用户提交的解封申请。通过后立即恢复账号状态并驱逐风控缓存。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="load(true)">刷新</UButton>
      </template>
    </AdminPageHeader>

    <AdminPanel class="admin-panel--flush">
      <template #header>
        <div class="admin-toolbar w-full">
          <button
            v-for="t in tabs"
            :key="t.label"
            class="admin-tab"
            :class="status === t.value ? 'admin-tab--active' : ''"
            @click="changeStatus(t.value)"
          >{{ t.label }}</button>
          <div class="ml-auto flex items-center gap-2">
            <input v-model="keyword" class="admin-form-input !w-48" placeholder="筛选本页 ID / 用户">
          </div>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>编号</th><th>用户</th><th>申诉说明</th><th>状态</th><th>提交时间</th><th class="text-right">操作</th></tr></thead>
          <tbody>
            <tr v-for="row in filtered" :key="row.id">
              <td class="font-mono text-[10px] muted">#{{ row.id }}</td>
              <td class="font-mono text-[11px]">{{ row.userId }}</td>
              <td class="max-w-[320px] truncate text-[11px]">{{ row.description }}</td>
              <td><span class="chip" :class="appealStatus(row.status).tone === 'mint' ? 'chip--mint' : appealStatus(row.status).tone === 'rose' ? 'chip--rose' : 'chip--amber'">{{ appealStatus(row.status).label }}</span></td>
              <td class="text-[10px] muted">{{ relativeTime(row.createdAt) }}</td>
              <td class="text-right">
                <UButton v-if="row.status === 0" size="xs" variant="outline" color="primary" @click="openHandle(row)">复核</UButton>
                <span v-else class="text-[10px] muted" :title="row.handleNote || ''">{{ row.handleNote || '已完成' }}</span>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="py-16 text-center text-[11px] muted">{{ loading ? '加载中…' : '当前筛选下没有申诉记录。' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template #footer>
        <div class="admin-pager">
          <span class="admin-pager__label mr-auto">每页 {{ pageSize }} 条 · 游标分页</span>
          <UButton size="xs" variant="ghost" color="neutral" :disabled="!cursorStack.length || loading" @click="prevPage">上一页</UButton>
          <UButton size="xs" variant="outline" color="neutral" :disabled="!hasMore || loading" @click="nextPage">下一页</UButton>
        </div>
      </template>
    </AdminPanel>

    <UModal v-model:open="handleOpen" title="复核申诉" :description="current ? `申诉 #${current.id} · 用户 ${current.userId}` : ''">
      <template #body>
        <div class="space-y-4">
          <div v-if="current" class="rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-[11px] leading-6">{{ current.description }}</div>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="opt in [{ v: 1, label: '通过解封', tone: 'chip--mint' }, { v: 2, label: '驳回', tone: 'chip--rose' }]"
              :key="opt.v"
              class="rounded-xl border px-3 py-2.5 text-[11px]"
              :class="handleResult === opt.v ? 'border-[var(--violet)]/50 bg-[var(--violet)]/10' : 'hairline'"
              @click="handleResult = opt.v"
            >
              <span class="chip" :class="opt.tone">{{ opt.label }}</span>
            </button>
          </div>
          <div>
            <label class="admin-form-label">复核备注</label>
            <textarea v-model="handleNote" rows="3" class="admin-form-input" placeholder="记录复核结论"></textarea>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="handleOpen = false">取消</UButton>
          <UButton :loading="busy" @click="submitHandle">提交复核</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import type { SectionView } from '~/types/api'
import { useAdmin } from '~/composables/useAdmin'
import { relativeTime } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const rows = ref<SectionView[]>([])
const keyword = ref('')
const loading = ref(false)
const dialogOpen = ref(false)
const editing = ref<SectionView | null>(null)
const busy = ref(false)
const form = reactive({ name: '', description: '', sortOrder: 0, status: 0 })

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return rows.value
  return rows.value.filter(s => [s.name, s.description, s.id].some(v => String(v ?? '').toLowerCase().includes(kw)))
})

async function load() {
  loading.value = true
  try {
    rows.value = await admin.call<SectionView[]>('/api/admin/forum/sections')
  } catch (error) {
    toast.add({ title: '版区列表加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  Object.assign(form, { name: '', description: '', sortOrder: rows.value.length, status: 0 })
  dialogOpen.value = true
}

function openEdit(row: SectionView) {
  editing.value = row
  Object.assign(form, { name: row.name, description: row.description || '', sortOrder: row.sortOrder, status: row.status })
  dialogOpen.value = true
}

async function save() {
  busy.value = true
  try {
    if (editing.value) {
      await admin.call(`/api/admin/forum/sections/${editing.value.id}`, 'PUT', { ...form })
      toast.add({ title: '版区已更新', color: 'success' })
    } else {
      await admin.call('/api/admin/forum/sections', 'POST', {
        name: form.name, description: form.description, sortOrder: form.sortOrder
      })
      toast.add({ title: '版区已创建', color: 'success' })
    }
    dialogOpen.value = false
    await Promise.all([load(), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '保存失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function toggleStatus(row: SectionView) {
  busy.value = true
  try {
    await admin.call(`/api/admin/forum/sections/${row.id}`, 'PUT', { status: row.status === 0 ? 1 : 0 })
    toast.add({ title: row.status === 0 ? '版区已停用' : '版区已启用', color: 'success' })
    await Promise.all([load(), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '状态切换失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="FORUM / 版区管理"
      title="版区管理"
      description="组织论坛的内容分区；停用后的版区不再对前台展示。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="load">刷新</UButton>
        <UButton size="sm" @click="openCreate"><UIcon name="i-lucide-plus" class="h-3.5 w-3.5" />新建版区</UButton>
      </template>
    </AdminPageHeader>

    <AdminPanel class="admin-panel--flush">
      <template #header>
        <div class="admin-toolbar w-full">
          <div class="eyebrow">SECTIONS · {{ rows.length }}</div>
          <input v-model="keyword" class="admin-form-input ml-auto !w-56" placeholder="筛选版区">
        </div>
      </template>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>排序</th><th>版区</th><th>主题数</th><th>状态</th><th>创建时间</th><th class="text-right">操作</th></tr></thead>
          <tbody>
            <tr v-for="row in filtered" :key="row.id">
              <td class="font-mono text-[10px] muted">{{ row.sortOrder }}</td>
              <td>
                <div class="text-[12px] font-medium">{{ row.name }}</div>
                <div class="mt-1 max-w-[320px] truncate text-[10px] muted">{{ row.description || '暂无简介' }}</div>
              </td>
              <td class="mono-num text-[11px]">{{ row.topicCount }}</td>
              <td><span class="chip" :class="row.status === 0 ? 'chip--mint' : 'chip--rose'">{{ row.status === 0 ? '启用' : '停用' }}</span></td>
              <td class="text-[10px] muted">{{ relativeTime(row.createdAt) }}</td>
              <td class="text-right">
                <div class="flex justify-end gap-2">
                  <UButton size="xs" variant="ghost" color="neutral" @click="openEdit(row)">编辑</UButton>
                  <UButton size="xs" variant="outline" :color="row.status === 0 ? 'error' : 'success'" :loading="busy" @click="toggleStatus(row)">{{ row.status === 0 ? '停用' : '启用' }}</UButton>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="py-16 text-center text-[11px] muted">{{ loading ? '加载中…' : '没有匹配的版区。' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>

    <UModal v-model:open="dialogOpen" :title="editing ? `编辑版区 · ${editing.name}` : '新建版区'" description="版区是论坛内容的第一层组织单位">
      <template #body>
        <div class="space-y-4">
          <div>
            <label class="admin-form-label">名称</label>
            <input v-model="form.name" class="admin-form-input" maxlength="32" placeholder="例如：兽设工坊">
          </div>
          <div>
            <label class="admin-form-label">简介</label>
            <textarea v-model="form.description" rows="3" class="admin-form-input" maxlength="200" placeholder="一句话描述版区主题"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="admin-form-label">排序</label>
              <input v-model.number="form.sortOrder" type="number" class="admin-form-input">
            </div>
            <div v-if="editing">
              <label class="admin-form-label">状态</label>
              <select v-model.number="form.status" class="admin-form-select">
                <option :value="0">启用</option>
                <option :value="1">停用</option>
              </select>
            </div>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="dialogOpen = false">取消</UButton>
          <UButton :loading="busy" @click="save">保存</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import type { ClientView } from '~/types/api'
import { useAdmin } from '~/composables/useAdmin'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const rows = ref<ClientView[]>([])
const keyword = ref('')
const loading = ref(false)
const busy = ref(false)
const secret = ref('')

const createOpen = ref(false)
const editOpen = ref(false)
const confirmOpen = ref(false)
const current = ref<ClientView | null>(null)
const pendingDelete = ref<ClientView | null>(null)

const createForm = reactive({ clientId: '', clientName: '', clientType: 'confidential', redirectUris: 'http://localhost:5173/callback', scopes: 'openid,profile' })
const editForm = reactive({ clientName: '', redirectUris: '', scopes: '', consentRequired: true, enabled: true })

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return rows.value
  return rows.value.filter(c => [c.clientId, c.clientName, c.clientType, ...c.redirectUris, ...c.scopes]
    .some(v => String(v ?? '').toLowerCase().includes(kw)))
})

function splitList(value: string): string[] {
  return value.split(/[,，\s]+/).map(v => v.trim()).filter(Boolean)
}

async function load() {
  loading.value = true
  try {
    rows.value = await admin.call<ClientView[]>('/api/admin/clients')
  } catch (error) {
    toast.add({ title: '客户端列表加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
}

async function create() {
  busy.value = true
  try {
    const res = await admin.call<{ clientSecret: string | null, client: ClientView }>('/api/admin/clients', 'POST', {
      clientId: createForm.clientId.trim(),
      clientName: createForm.clientName.trim(),
      clientType: createForm.clientType,
      redirectUris: splitList(createForm.redirectUris),
      scopes: splitList(createForm.scopes),
      consentRequired: true
    })
    secret.value = res.clientSecret || '公共客户端无需密钥，使用 PKCE 授权。'
    createOpen.value = false
    await Promise.all([load(), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '创建失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

function openEdit(row: ClientView) {
  current.value = row
  Object.assign(editForm, {
    clientName: row.clientName,
    redirectUris: row.redirectUris.join(', '),
    scopes: row.scopes.join(', '),
    consentRequired: row.consentRequired,
    enabled: row.enabled
  })
  editOpen.value = true
}

async function saveEdit() {
  if (!current.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/clients/${current.value.clientId}/update`, 'POST', {
      clientName: editForm.clientName,
      redirectUris: splitList(editForm.redirectUris),
      scopes: splitList(editForm.scopes),
      consentRequired: editForm.consentRequired,
      enabled: editForm.enabled
    })
    toast.add({ title: '客户端已更新', color: 'success' })
    editOpen.value = false
    await load()
  } catch (error) {
    toast.add({ title: '更新失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function toggleEnabled(row: ClientView) {
  busy.value = true
  try {
    await admin.call(`/api/admin/clients/${row.clientId}/update`, 'POST', { enabled: !row.enabled })
    toast.add({ title: row.enabled ? '应用已停用' : '应用已启用', color: 'success' })
    await load()
  } catch (error) {
    toast.add({ title: '状态切换失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function resetSecret(row: ClientView) {
  busy.value = true
  try {
    const res = await admin.call<{ clientSecret: string } | null>(`/api/admin/clients/${row.clientId}/reset-secret`, 'POST')
    secret.value = res?.clientSecret || ''
    await load()
  } catch (error) {
    toast.add({ title: '重置密钥失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

function askDelete(row: ClientView) {
  pendingDelete.value = row
  confirmOpen.value = true
}

async function remove() {
  if (!pendingDelete.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/clients/${pendingDelete.value.clientId}/delete`, 'POST')
    toast.add({ title: '客户端已删除', color: 'success' })
    confirmOpen.value = false
    await Promise.all([load(), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '删除失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="ECOSYSTEM / 开放平台"
      title="开放平台"
      description="管理第三方 OAuth 客户端。客户端密钥明文只在创建与重置时出现一次。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="load">刷新</UButton>
        <UButton size="sm" @click="createOpen = true"><UIcon name="i-lucide-plus" class="h-3.5 w-3.5" />注册应用</UButton>
      </template>
    </AdminPageHeader>

    <div v-if="secret" class="mb-5 rounded-14 border border-[var(--amber)]/30 bg-[var(--amber)]/6 px-5 py-4">
      <div class="eyebrow mb-2 text-[var(--amber)]">ONE-TIME SECRET · 请立即保存</div>
      <code class="block break-all font-mono text-[12px] text-[var(--amber)]">{{ secret }}</code>
      <button class="mt-3 text-[10px] muted hover:text-[var(--paper)]" @click="secret = ''">我已保存</button>
    </div>

    <AdminPanel class="admin-panel--flush">
      <template #header>
        <div class="admin-toolbar w-full">
          <div class="eyebrow">CLIENTS · {{ rows.length }}</div>
          <input v-model="keyword" class="admin-form-input ml-auto !w-56" placeholder="筛选应用">
        </div>
      </template>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>应用</th><th>类型</th><th>回调地址</th><th>Scopes</th><th>状态</th><th class="text-right">操作</th></tr></thead>
          <tbody>
            <tr v-for="c in filtered" :key="c.clientId">
              <td>
                <div class="text-[12px] font-medium">{{ c.clientName }}</div>
                <div class="font-mono text-[9px] muted">{{ c.clientId }}</div>
              </td>
              <td>
                <span class="chip" :class="c.clientType === 'public' ? 'chip--violet' : 'chip--amber'">{{ c.clientType }}</span>
                <div v-if="c.pkceRequired" class="mt-1 text-[9px] muted">PKCE</div>
              </td>
              <td class="max-w-[220px] truncate text-[10px] muted">{{ c.redirectUris.join(', ') }}</td>
              <td class="max-w-[180px] truncate text-[10px] muted">{{ c.scopes.join(', ') }}</td>
              <td><span class="chip" :class="c.enabled ? 'chip--mint' : 'chip--rose'">{{ c.enabled ? '启用' : '停用' }}</span></td>
              <td class="text-right">
                <div class="flex justify-end gap-2">
                  <UButton size="xs" variant="ghost" color="neutral" @click="openEdit(c)">编辑</UButton>
                  <UButton size="xs" variant="ghost" color="neutral" :loading="busy" @click="toggleEnabled(c)">{{ c.enabled ? '停用' : '启用' }}</UButton>
                  <UButton v-if="c.hasSecret" size="xs" variant="outline" color="warning" :loading="busy" @click="resetSecret(c)">重置密钥</UButton>
                  <UButton size="xs" variant="ghost" color="error" @click="askDelete(c)">删除</UButton>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="py-16 text-center text-[11px] muted">{{ loading ? '加载中…' : '还没有第三方应用。' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>

    <UModal v-model:open="createOpen" title="注册应用" description="公共客户端使用 PKCE，无需客户端密钥">
      <template #body>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="admin-form-label">Client ID</label>
            <input v-model="createForm.clientId" class="admin-form-input" placeholder="4-50 位，留空自动生成">
          </div>
          <div>
            <label class="admin-form-label">应用名称</label>
            <input v-model="createForm.clientName" class="admin-form-input" placeholder="例如：星野移动端">
          </div>
          <div>
            <label class="admin-form-label">客户端类型</label>
            <select v-model="createForm.clientType" class="admin-form-select">
              <option value="confidential">confidential（密钥）</option>
              <option value="public">public（PKCE）</option>
            </select>
          </div>
          <div>
            <label class="admin-form-label">回调地址</label>
            <input v-model="createForm.redirectUris" class="admin-form-input" placeholder="多个地址用逗号分隔">
          </div>
          <div class="sm:col-span-2">
            <label class="admin-form-label">授权范围</label>
            <input v-model="createForm.scopes" class="admin-form-input" placeholder="openid, profile">
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="createOpen = false">取消</UButton>
          <UButton :loading="busy" @click="create">创建</UButton>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="editOpen" :title="current ? `编辑应用 · ${current.clientName}` : '编辑应用'" description="更新基本信息与授权配置">
      <template #body>
        <div class="space-y-3">
          <div>
            <label class="admin-form-label">应用名称</label>
            <input v-model="editForm.clientName" class="admin-form-input">
          </div>
          <div>
            <label class="admin-form-label">回调地址</label>
            <input v-model="editForm.redirectUris" class="admin-form-input">
          </div>
          <div>
            <label class="admin-form-label">授权范围</label>
            <input v-model="editForm.scopes" class="admin-form-input">
          </div>
          <div class="flex gap-5">
            <label class="flex items-center gap-2 text-[11px]">
              <input v-model="editForm.consentRequired" type="checkbox"> 需要授权确认
            </label>
            <label class="flex items-center gap-2 text-[11px]">
              <input v-model="editForm.enabled" type="checkbox"> 启用应用
            </label>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="editOpen = false">取消</UButton>
          <UButton :loading="busy" @click="saveEdit">保存</UButton>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="confirmOpen" title="删除客户端" :description="pendingDelete ? `将删除 ${pendingDelete.clientName}，已签发令牌会立即失效。` : ''">
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="confirmOpen = false">取消</UButton>
          <UButton color="error" :loading="busy" @click="remove">确认删除</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import type { UserRiskView, ClientView } from '~/types/api'

interface ReportRow { id: number, reporterId: number, targetType: number, targetId: number, reason: string, description: string, status: number, handleNote: string | null, handledAt: string | null, createdAt: string }
interface AppealRow { id: number, userId: number, description: string, status: number, handleNote: string | null, handledAt: string | null, createdAt: string }
interface RoleRow { id: number, code: string, name: string, permissions: string[], builtin: boolean }
interface GrantRow { id: number, roleCode: string, roleName: string, scopeType: number, scopeId: number, grantedAt: string | null }

type Tab = 'overview' | 'reports' | 'appeals' | 'users' | 'roles' | 'clients'
const tabs: Array<{ key: Tab, label: string, hint: string }> = [
  { key: 'overview', label: '概览', hint: '00' },
  { key: 'reports', label: '举报', hint: '01' },
  { key: 'appeals', label: '申诉', hint: '02' },
  { key: 'users', label: '用户风控', hint: '03' },
  { key: 'roles', label: '角色', hint: '04' },
  { key: 'clients', label: '开放平台', hint: '05' }
]

const auth = useAuthStore()
const toast = useToast()
const tab = ref<Tab>('overview')
const reports = ref<ReportRow[]>([])
const appeals = ref<AppealRow[]>([])
const roles = ref<RoleRow[]>([])
const grants = ref<GrantRow[]>([])
const clients = ref<ClientView[]>([])
const loading = ref(false)
const denied = ref(false)

const userQuery = ref('')
const userDetail = ref<UserRiskView | null>(null)
const muteForm = reactive({ scopeType: 0, scopeId: 0, hours: 24, reason: '' })
const assignForm = reactive({ userId: 0, roleCode: 'moderator', scopeType: 1, scopeId: 0 })
const grantsQuery = ref(0)
const noteDraft = reactive<Record<number, string>>({})

const clientForm = reactive({
  clientId: '', clientName: '', clientType: 'public', redirectUris: 'http://localhost:5173/callback', scopes: 'openid,profile'
})
const newSecret = ref('')

function err(error: unknown) {
  toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
}

async function call<T>(path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
  const { request } = useApi()
  return request<T>(path, { method, body })
}

async function loadTab() {
  if (!auth.isLogged) return
  loading.value = true
  denied.value = false
  try {
    if (tab.value === 'reports') reports.value = await call<ReportRow[]>('/api/admin/reports')
    if (tab.value === 'appeals') appeals.value = await call<AppealRow[]>('/api/admin/appeals')
    if (tab.value === 'roles') roles.value = await call<RoleRow[]>('/api/admin/roles')
    if (tab.value === 'clients') clients.value = await call<ClientView[]>('/api/admin/clients')
  } catch (error) {
    denied.value = true
    if (!(error as Error).message.includes('无权')) err(error)
  } finally {
    loading.value = false
  }
}

watch(tab, loadTab)

async function handleReport(row: ReportRow, result: number) {
  try {
    await call(`/api/admin/reports/${row.id}/handle`, 'POST', { result, note: noteDraft[row.id] || '' })
    row.status = result
    toast.add({ title: result === 1 ? '举报成立，处置已执行' : '举报已驳回', color: 'success' })
  } catch (error) { err(error) }
}

async function handleAppeal(row: AppealRow, result: number) {
  try {
    await call(`/api/admin/appeals/${row.id}/handle`, 'POST', { result, note: noteDraft[row.id] || '' })
    row.status = result
    toast.add({ title: result === 1 ? '申诉通过，封禁已解除' : '申诉已驳回', color: 'success' })
  } catch (error) { err(error) }
}

async function findUser() {
  if (!userQuery.value.trim()) return
  try {
    userDetail.value = await call<UserRiskView>(`/api/admin/users/${userQuery.value.trim()}`)
  } catch (error) { err(error) }
}

async function mutateUser(action: 'ban' | 'unban' | 'mute' | 'unmute', reason?: string) {
  if (!userDetail.value) return
  const id = userDetail.value.id
  try {
    const body = action === 'mute'
      ? { scopeType: muteForm.scopeType, scopeId: muteForm.scopeId, hours: muteForm.hours, reason: reason || muteForm.reason }
      : action === 'unmute'
        ? { scopeType: muteForm.scopeType, scopeId: muteForm.scopeId }
        : action === 'ban' ? { reason: reason || '管理操作' } : undefined
    await call(`/api/admin/users/${id}/${action}`, 'POST', body)
    toast.add({ title: '操作已生效', color: 'success' })
    await findUser()
  } catch (error) { err(error) }
}

async function loadGrants() {
  if (!grantsQuery.value) return
  try {
    grants.value = await call<GrantRow[]>(`/api/admin/roles/users/${grantsQuery.value}`)
  } catch (error) { err(error) }
}

async function assignRole() {
  try {
    await call('/api/admin/roles/assign', 'POST', assignForm)
    toast.add({ title: '角色已授予', color: 'success' })
    await loadGrants()
  } catch (error) { err(error) }
}

async function revokeGrant(g: GrantRow) {
  try {
    await call('/api/admin/roles/revoke', 'POST', {
      userId: grantsQuery.value, roleCode: g.roleCode, scopeType: g.scopeType, scopeId: g.scopeId
    })
    grants.value = grants.value.filter(x => x.id !== g.id)
  } catch (error) { err(error) }
}

async function createClient() {
  try {
    const created = await call<{ clientSecret: string | null, client: ClientView }>('/api/admin/clients', 'POST', {
      clientId: clientForm.clientId,
      clientName: clientForm.clientName,
      clientType: clientForm.clientType,
      redirectUris: clientForm.redirectUris.split(/[,，\s]+/).filter(Boolean),
      scopes: clientForm.scopes.split(/[,，\s]+/).filter(Boolean),
      consentRequired: true
    })
    newSecret.value = created.clientSecret || '（公共客户端无密钥）'
    await loadTab()
  } catch (error) { err(error) }
}

async function clientAction(clientId: string, action: 'update' | 'reset-secret' | 'delete', body?: unknown) {
  try {
    const res = await call<{ clientSecret?: string } | null>(`/api/admin/clients/${clientId}/${action}`, 'POST', body)
    if (action === 'reset-secret') newSecret.value = res?.clientSecret || ''
    toast.add({ title: '操作已生效', color: 'success' })
    await loadTab()
  } catch (error) { err(error) }
}

onMounted(() => {
  auth.hydrate()
  if (!auth.isLogged) {
    toast.add({ title: '请先登录', description: '治理台需要管理员权限', color: 'warning' })
  } else {
    loadTab()
  }
})
</script>

<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <div class="eyebrow">CONTROL ROOM / 治理台</div>
        <h1 class="display mt-3 text-5xl">星野的<span class="display-italic">秩序</span></h1>
        <p class="mt-3 text-xs muted">举报、申诉、封禁、禁言与开放平台，都在这一个入口完成。</p>
      </div>
      <div v-if="auth.isLogged" class="chip chip--mint"><span class="dot" /> {{ auth.displayName }} · 已接入权限体系</div>
    </header>

    <div class="mt-10 grid gap-8 lg:grid-cols-[196px_minmax(0,1fr)]">
      <aside>
        <div class="ink-panel ink-panel--flip px-3 py-4">
          <button
            v-for="t in tabs"
            :key="t.key"
            class="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors"
            :class="tab === t.key ? 'bg-white/8 text-[var(--paper)]' : 'muted hover:bg-white/[.03]'"
            @click="tab = t.key"
          >
            <span class="font-mono text-[9px] opacity-50">{{ t.hint }}</span>{{ t.label }}
          </button>
        </div>
      </aside>

      <section class="min-w-0">
        <div v-if="denied" class="ink-panel px-6 py-16 text-center">
          <div class="display text-2xl">权限不足</div>
          <p class="mt-3 text-xs muted">当前账号没有对应权限点。请联系管理员授予角色。</p>
        </div>

        <div v-else-if="loading" class="space-y-3">
          <div v-for="i in 5" :key="i" class="h-14 animate-pulse rounded-xl bg-white/[.03]" />
        </div>

        <!-- 概览 -->
        <div v-else-if="tab === 'overview'" class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="ink-panel px-5 py-6">
              <div class="eyebrow mb-3">ENFORCEMENT</div>
              <div class="display text-2xl">封禁即时生效</div>
              <p class="mt-3 text-[11px] leading-6 muted">封禁时吊销刷新令牌，已签发访问令牌经认证过滤器实时拦截，最长执法空窗为零。</p>
            </div>
            <div class="ink-panel ink-panel--flip px-5 py-6">
              <div class="eyebrow mb-3">MUTE SCOPE</div>
              <div class="display text-2xl">两级禁言</div>
              <p class="mt-3 text-[11px] leading-6 muted">全站禁言阻断全部发布；版区禁言只影响指定版区，到期自动解除。</p>
            </div>
            <div class="ink-panel px-5 py-6">
              <div class="eyebrow mb-3">ACCESS MODEL</div>
              <div class="display text-2xl">带作用域 RBAC</div>
              <p class="mt-3 text-[11px] leading-6 muted">操作级权限点 + 全局/版区作用域，超管白名单独立兜底。</p>
            </div>
          </div>
          <div class="ink-panel ink-panel--notch px-6 py-6">
            <div class="eyebrow mb-4">QUICK ACTIONS</div>
            <div class="flex flex-wrap gap-3">
              <UButton variant="outline" color="primary" @click="tab = 'reports'">处理举报</UButton>
              <UButton variant="outline" color="warning" @click="tab = 'appeals'">查看申诉</UButton>
              <UButton variant="outline" color="success" @click="tab = 'users'">用户风控</UButton>
              <UButton variant="outline" @click="tab = 'clients'">客户端管理</UButton>
            </div>
          </div>
        </div>

        <!-- 举报 -->
        <div v-else-if="tab === 'reports'" class="ink-panel overflow-hidden">
          <table class="data-table">
            <thead><tr><th>ID</th><th>目标</th><th>理由</th><th>状态</th><th>处置</th></tr></thead>
            <tbody>
              <tr v-for="r in reports" :key="r.id">
                <td class="font-mono text-[10px] muted">#{{ r.id }}</td>
                <td class="text-[11px]">类型 {{ r.targetType }} · #{{ r.targetId }}</td>
                <td class="max-w-[220px]"><div class="truncate text-[11px]">{{ r.reason }}</div><div class="truncate text-[10px] muted">{{ r.description }}</div></td>
                <td><span class="chip" :class="r.status ? 'chip--mint' : 'chip--amber'">{{ r.status ? '已处理' : '待处理' }}</span></td>
                <td>
                  <div v-if="!r.status" class="flex items-center gap-2">
                    <input v-model="noteDraft[r.id]" placeholder="处置备注" class="w-24 rounded-lg border hairline bg-black/20 px-2 py-1 text-[10px] outline-none">
                    <UButton size="xs" color="error" @click="handleReport(r, 1)">成立</UButton>
                    <UButton size="xs" variant="ghost" color="neutral" @click="handleReport(r, 2)">驳回</UButton>
                  </div>
                  <span v-else class="text-[10px] muted">{{ r.handleNote || '—' }}</span>
                </td>
              </tr>
              <tr v-if="!reports.length"><td colspan="5" class="py-14 text-center text-xs muted">暂无举报记录。</td></tr>
            </tbody>
          </table>
        </div>

        <!-- 申诉 -->
        <div v-else-if="tab === 'appeals'" class="ink-panel overflow-hidden">
          <table class="data-table">
            <thead><tr><th>ID</th><th>用户</th><th>说明</th><th>状态</th><th>处理</th></tr></thead>
            <tbody>
              <tr v-for="a in appeals" :key="a.id">
                <td class="font-mono text-[10px] muted">#{{ a.id }}</td>
                <td class="font-mono text-[11px]">{{ a.userId }}</td>
                <td class="max-w-[240px] truncate text-[11px]">{{ a.description }}</td>
                <td><span class="chip" :class="a.status ? 'chip--mint' : 'chip--amber'">{{ a.status === 1 ? '通过' : a.status === 2 ? '驳回' : '待处理' }}</span></td>
                <td>
                  <div v-if="!a.status" class="flex gap-2">
                    <UButton size="xs" color="success" @click="handleAppeal(a, 1)">通过解封</UButton>
                    <UButton size="xs" variant="ghost" color="neutral" @click="handleAppeal(a, 2)">驳回</UButton>
                  </div>
                </td>
              </tr>
              <tr v-if="!appeals.length"><td colspan="5" class="py-14 text-center text-xs muted">暂无申诉。</td></tr>
            </tbody>
          </table>
        </div>

        <!-- 用户风控 -->
        <div v-else-if="tab === 'users'" class="space-y-5">
          <div class="ink-panel flex flex-wrap gap-3 px-5 py-5">
            <input v-model="userQuery" placeholder="输入用户 ID（雪花 ID）" class="min-w-0 flex-1 rounded-xl border hairline bg-black/20 px-4 py-2.5 text-xs outline-none">
            <UButton @click="findUser">查询风控状态</UButton>
          </div>
          <template v-if="userDetail">
            <div class="ink-panel ink-panel--flip px-6 py-6">
              <div class="flex flex-wrap items-center gap-4">
                <UserBubble :name="userDetail.username" :nickname="userDetail.nickname" size="lg" />
                <div>
                  <div class="display text-2xl">{{ userDetail.nickname || userDetail.username }}</div>
                  <div class="mt-1 text-[11px] muted">@{{ userDetail.username }} · #{{ userDetail.id }}</div>
                </div>
                <span class="flex-1" />
                <span class="chip" :class="userDetail.status === 1 ? 'chip--rose' : 'chip--mint'">
                  {{ userDetail.status === 1 ? '已封禁' : '正常' }}
                </span>
              </div>
              <div class="mt-6 flex flex-wrap gap-3 border-t hairline pt-5">
                <UButton v-if="userDetail.status !== 1" color="error" variant="outline" @click="mutateUser('ban')">封禁账号</UButton>
                <UButton v-else color="success" variant="outline" @click="mutateUser('unban')">解除封禁</UButton>
              </div>
            </div>

            <div class="ink-panel px-6 py-6">
              <div class="eyebrow mb-4">MUTE / 禁言控制</div>
              <div class="grid gap-3 sm:grid-cols-4">
                <select v-model.number="muteForm.scopeType" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                  <option :value="0">全站禁言</option><option :value="1">版区禁言</option>
                </select>
                <input v-if="muteForm.scopeType === 1" v-model.number="muteForm.scopeId" type="number" placeholder="版区 ID" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                <input v-else disabled placeholder="scopeId = 0" class="rounded-xl border hairline bg-black/10 px-3 py-2 text-xs muted outline-none">
                <input v-model.number="muteForm.hours" type="number" min="1" max="720" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                <input v-model="muteForm.reason" placeholder="原因" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              </div>
              <div class="mt-4 flex gap-3">
                <UButton variant="outline" color="warning" @click="mutateUser('mute')">施加禁言</UButton>
                <UButton variant="ghost" color="neutral" @click="mutateUser('unmute')">解除禁言</UButton>
              </div>
              <div v-if="userDetail.activeMutes.length" class="mt-5 space-y-2">
                <div v-for="m in userDetail.activeMutes" :key="m.id" class="flex flex-wrap items-center gap-3 rounded-xl border hairline px-4 py-3 text-[11px]">
                  <span class="chip chip--rose">{{ m.scopeType === 0 ? '全站' : `版区 ${m.scopeId}` }}</span>
                  <span class="muted">至 {{ m.mutedUntil }}</span>
                  <span class="flex-1" />
                  <span class="muted">{{ m.reason || '未填写原因' }}</span>
                </div>
              </div>
              <p v-else class="mt-5 text-[11px] muted">当前没有生效中的禁言。</p>
            </div>
          </template>
          <div v-else class="ink-panel px-6 py-16 text-center text-xs muted">查询一个用户，查看其封禁与禁言状态。</div>
        </div>

        <!-- 角色 -->
        <div v-else-if="tab === 'roles'" class="space-y-5">
          <div class="ink-panel overflow-hidden">
            <table class="data-table">
              <thead><tr><th>角色</th><th>权限点</th><th>内置</th></tr></thead>
              <tbody>
                <tr v-for="r in roles" :key="r.id">
                  <td class="text-xs"><div class="font-medium">{{ r.name }}</div><div class="font-mono text-[10px] muted">{{ r.code }}</div></td>
                  <td class="max-w-md"><div class="flex flex-wrap gap-1"><span v-for="p in r.permissions" :key="p" class="chip !py-0.5 !text-[9px]">{{ p }}</span></div></td>
                  <td class="text-[10px] muted">{{ r.builtin ? '是' : '否' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ink-panel ink-panel--flip px-6 py-6">
            <div class="eyebrow mb-4">GRANT / 授予角色</div>
            <div class="grid gap-3 sm:grid-cols-4">
              <input v-model.number="assignForm.userId" type="number" placeholder="用户 ID" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              <select v-model="assignForm.roleCode" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                <option v-for="r in roles" :key="r.code" :value="r.code">{{ r.code }}</option>
              </select>
              <select v-model.number="assignForm.scopeType" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                <option :value="0">全局</option><option :value="1">版区</option>
              </select>
              <input v-model.number="assignForm.scopeId" type="number" placeholder="scopeId（全局填 0）" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
            </div>
            <div class="mt-4 flex gap-3">
              <UButton variant="outline" color="primary" @click="assignRole">授予</UButton>
              <input v-model.number="grantsQuery" type="number" placeholder="查询某用户的授权" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              <UButton variant="ghost" color="neutral" @click="loadGrants">查询</UButton>
            </div>
            <div v-if="grants.length" class="mt-5 space-y-2">
              <div v-for="g in grants" :key="g.id" class="flex items-center gap-3 rounded-xl border hairline px-4 py-2.5 text-[11px]">
                <span class="chip chip--violet">{{ g.roleCode }}</span>
                <span class="muted">{{ g.scopeType === 0 ? '全局' : `版区 ${g.scopeId}` }}</span>
                <span class="flex-1" />
                <button class="text-[10px] text-[var(--rose)]" @click="revokeGrant(g)">撤销</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 开放平台 -->
        <div v-else-if="tab === 'clients'" class="space-y-5">
          <div v-if="newSecret" class="ink-panel ink-panel--notch border-[var(--amber)]/30 px-6 py-5">
            <div class="eyebrow mb-2 text-[var(--amber)]">ONE-TIME SECRET · 请立即保存</div>
            <code class="break-all font-mono text-[12px] text-[var(--amber)]">{{ newSecret }}</code>
            <button class="ml-3 text-[10px] muted hover:text-[var(--paper)]" @click="newSecret = ''">我已保存</button>
          </div>
          <div class="ink-panel overflow-hidden">
            <table class="data-table">
              <thead><tr><th>客户端</th><th>类型</th><th>回调</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                <tr v-for="c in clients" :key="c.clientId">
                  <td class="text-xs"><div class="font-medium">{{ c.clientName }}</div><div class="font-mono text-[10px] muted">{{ c.clientId }}</div></td>
                  <td class="text-[10px] muted">{{ c.clientType }}</td>
                  <td class="max-w-[200px] truncate text-[10px] muted">{{ c.redirectUris.join(', ') }}</td>
                  <td><span class="chip" :class="c.enabled ? 'chip--mint' : 'chip--rose'">{{ c.enabled ? '启用' : '停用' }}</span></td>
                  <td>
                    <div class="flex flex-wrap gap-2">
                      <button class="text-[10px] text-[var(--violet)]" @click="clientAction(c.clientId, 'update', { enabled: !c.enabled })">{{ c.enabled ? '停用' : '启用' }}</button>
                      <button v-if="c.clientType === 'confidential'" class="text-[10px] text-[var(--amber)]" @click="clientAction(c.clientId, 'reset-secret')">重置密钥</button>
                      <button class="text-[10px] text-[var(--rose)]" @click="clientAction(c.clientId, 'delete')">删除</button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!clients.length"><td colspan="5" class="py-14 text-center text-xs muted">暂无第三方客户端。</td></tr>
              </tbody>
            </table>
          </div>
          <div class="ink-panel ink-panel--flip px-6 py-6">
            <div class="eyebrow mb-4">NEW CLIENT / 注册应用</div>
            <div class="grid gap-3 sm:grid-cols-2">
              <input v-model="clientForm.clientId" placeholder="clientId（4-50 位）" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              <input v-model="clientForm.clientName" placeholder="应用名称" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              <select v-model="clientForm.clientType" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
                <option value="public">public（PKCE）</option><option value="confidential">confidential（密钥）</option>
              </select>
              <input v-model="clientForm.redirectUris" placeholder="回调地址，逗号分隔" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none">
              <input v-model="clientForm.scopes" placeholder="scopes，逗号分隔" class="rounded-xl border hairline bg-black/20 px-3 py-2 text-xs outline-none sm:col-span-2">
            </div>
            <div class="mt-4"><UButton variant="outline" color="primary" @click="createClient">创建客户端</UButton></div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

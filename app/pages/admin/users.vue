<script setup lang="ts">
import type { AdminUserRow, MuteView, UserRiskView } from '~/types/api'
import { P, useAdmin } from '~/composables/useAdmin'
import { relativeTime } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const rows = ref<AdminUserRow[]>([])
const keyword = ref('')
const status = ref<number | null>(null)
const loading = ref(false)
const cursor = ref(0)
const cursorStack = ref<number[]>([])
const pageSize = 20
const hasMore = computed(() => rows.value.length >= pageSize)

const detailOpen = ref(false)
const detail = ref<UserRiskView | null>(null)
const busy = ref(false)

const muteOpen = ref(false)
const muteForm = reactive({ scopeType: 0, scopeId: 0, hours: 24, reason: '' })

const banOpen = ref(false)
const banReason = ref('')

async function load(reset = false) {
  if (reset) {
    cursor.value = 0
    cursorStack.value = []
  }
  loading.value = true
  try {
    const query = new URLSearchParams()
    if (keyword.value.trim()) query.set('keyword', keyword.value.trim())
    if (status.value !== null) query.set('status', String(status.value))
    if (cursor.value) query.set('cursor', String(cursor.value))
    query.set('limit', String(pageSize))
    rows.value = await admin.call<AdminUserRow[]>(`/api/admin/users?${query}`)
  } catch (error) {
    toast.add({ title: '用户列表加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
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

async function openDetail(id: number) {
  busy.value = true
  try {
    detail.value = await admin.call<UserRiskView>(`/api/admin/users/${id}`)
    detailOpen.value = true
  } catch (error) {
    toast.add({ title: '用户详情加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function mutate(action: 'ban' | 'unban', reason?: string) {
  if (!detail.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/users/${detail.value.id}/${action}`, 'POST',
      action === 'ban' ? { reason: reason || '管理操作' } : undefined)
    toast.add({ title: action === 'ban' ? '账号已封禁' : '账号已解封', color: 'success' })
    banOpen.value = false
    await Promise.all([openDetail(detail.value.id), load(), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function applyMute() {
  if (!detail.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/users/${detail.value.id}/mute`, 'POST', { ...muteForm })
    toast.add({ title: '禁言已生效', color: 'success' })
    muteOpen.value = false
    await Promise.all([openDetail(detail.value.id), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '禁言失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function removeMute(m: MuteView) {
  if (!detail.value) return
  busy.value = true
  try {
    await admin.call(`/api/admin/users/${detail.value.id}/unmute`, 'POST', {
      scopeType: m.scopeType, scopeId: m.scopeId
    })
    toast.add({ title: '禁言已解除', color: 'success' })
    await Promise.all([openDetail(detail.value.id), admin.loadConsole(true)])
  } catch (error) {
    toast.add({ title: '解除失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

function openMute() {
  muteForm.scopeType = 0
  muteForm.scopeId = 0
  muteForm.hours = 24
  muteForm.reason = ''
  muteOpen.value = true
}

function openBan() {
  banReason.value = ''
  banOpen.value = true
}

function search() {
  load(true)
}

onMounted(() => load(true))
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="IDENTITY / 用户风控"
      title="用户风控"
      description="检索账号，执行封禁/解封与全站/版区禁言；处置会即时影响已签发令牌。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="load(true)">刷新</UButton>
      </template>
    </AdminPageHeader>

    <AdminPanel class="admin-panel--flush">
      <template #header>
        <div class="admin-toolbar w-full">
          <input v-model="keyword" class="admin-form-input !w-56" placeholder="用户名 / 昵称 / 用户 ID" @keyup.enter="search">
          <select v-model.number="status" class="admin-form-select !w-28">
            <option :value="null">全部状态</option>
            <option :value="0">正常</option>
            <option :value="1">已封禁</option>
          </select>
          <UButton size="sm" variant="outline" color="neutral" @click="search">查询</UButton>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>用户</th><th>ID</th><th>状态</th><th>注册时间</th><th class="text-right">操作</th></tr></thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <div class="flex items-center gap-2.5">
                  <UserBubble :name="row.username" :nickname="row.nickname" size="sm" />
                  <div>
                    <div class="text-[11px]">{{ row.nickname || row.username }}</div>
                    <div class="font-mono text-[9px] muted">@{{ row.username }}</div>
                  </div>
                </div>
              </td>
              <td class="font-mono text-[10px] muted">{{ row.id }}</td>
              <td><span class="chip" :class="row.status === 1 ? 'chip--rose' : 'chip--mint'">{{ row.status === 1 ? '已封禁' : '正常' }}</span></td>
              <td class="text-[10px] muted">{{ row.createdAt ? relativeTime(row.createdAt) : '—' }}</td>
              <td class="text-right">
                <UButton size="xs" variant="outline" color="neutral" :loading="busy && detailOpen && detail?.id === row.id" @click="openDetail(row.id)">风控详情</UButton>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="5" class="py-16 text-center text-[11px] muted">{{ loading ? '加载中…' : '没有匹配的用户。' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template #footer>
        <div class="admin-pager">
          <span class="admin-pager__label mr-auto">每页 {{ pageSize }} 条</span>
          <UButton size="xs" variant="ghost" color="neutral" :disabled="!cursorStack.length || loading" @click="prevPage">上一页</UButton>
          <UButton size="xs" variant="outline" color="neutral" :disabled="!hasMore || loading" @click="nextPage">下一页</UButton>
        </div>
      </template>
    </AdminPanel>

    <UModal v-model:open="detailOpen" :title="detail ? `${detail.nickname || detail.username} · 风控详情` : '风控详情'" description="账号状态、令牌生效与禁言记录">
      <template #body>
        <div v-if="detail" class="space-y-5">
          <div class="flex flex-wrap items-center gap-3 rounded-xl border hairline bg-[var(--field)] px-4 py-3">
            <UserBubble :name="detail.username" :nickname="detail.nickname" size="lg" />
            <div>
              <div class="text-sm">{{ detail.nickname || detail.username }}</div>
              <div class="mt-1 font-mono text-[10px] muted">@{{ detail.username }} · #{{ detail.id }}</div>
            </div>
            <span class="ml-auto chip" :class="detail.status === 1 ? 'chip--rose' : 'chip--mint'">
              {{ detail.status === 1 ? '已封禁' : '正常' }}
            </span>
          </div>

          <div class="flex flex-wrap gap-2">
            <UButton v-if="detail.status !== 1 && admin.can(P.userBan)" size="sm" color="error" variant="outline" @click="openBan">封禁账号</UButton>
            <UButton v-if="detail.status === 1 && admin.can(P.userBan)" size="sm" color="success" variant="outline" :loading="busy" @click="mutate('unban')">解除封禁</UButton>
            <UButton v-if="admin.can(P.userMute)" size="sm" color="warning" variant="outline" @click="openMute">添加禁言</UButton>
          </div>

          <div>
            <div class="eyebrow mb-3">ACTIVE MUTES / 生效禁言</div>
            <div v-if="detail.activeMutes.length" class="space-y-2">
              <div v-for="m in detail.activeMutes" :key="m.id" class="flex flex-wrap items-center gap-2 rounded-xl border hairline px-3 py-2.5 text-[10px]">
                <span class="chip" :class="m.scopeType === 0 ? 'chip--rose' : 'chip--violet'">{{ m.scopeType === 0 ? '全站' : `版区 ${m.scopeId}` }}</span>
                <span class="muted">至 {{ m.mutedUntil }}</span>
                <span class="min-w-0 flex-1 truncate muted">{{ m.reason || '未填写原因' }}</span>
                <UButton v-if="admin.can(P.userMute)" size="xs" variant="ghost" color="neutral" :loading="busy" @click="removeMute(m)">解除</UButton>
              </div>
            </div>
            <p v-else class="text-[10px] muted">当前没有生效中的禁言。</p>
          </div>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="banOpen" title="封禁账号" :description="detail ? `目标：${detail.nickname || detail.username}` : ''">
      <template #body>
        <label class="admin-form-label">封禁原因</label>
        <textarea v-model="banReason" rows="3" class="admin-form-input" placeholder="用于系统通知与审计记录"></textarea>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="banOpen = false">取消</UButton>
          <UButton color="error" :loading="busy" @click="mutate('ban', banReason)">确认封禁</UButton>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="muteOpen" title="添加禁言" description="到期自动解除；版区禁言只影响指定版区">
      <template #body>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="admin-form-label">作用范围</label>
            <select v-model.number="muteForm.scopeType" class="admin-form-select">
              <option :value="0">全站禁言</option>
              <option :value="1">版区禁言</option>
            </select>
          </div>
          <div>
            <label class="admin-form-label">版区 ID</label>
            <input v-model.number="muteForm.scopeId" type="number" class="admin-form-input" :disabled="muteForm.scopeType === 0" placeholder="全站填 0">
          </div>
          <div>
            <label class="admin-form-label">时长（小时）</label>
            <input v-model.number="muteForm.hours" type="number" min="1" max="720" class="admin-form-input">
          </div>
          <div>
            <label class="admin-form-label">原因</label>
            <input v-model="muteForm.reason" class="admin-form-input" placeholder="选填">
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="muteOpen = false">取消</UButton>
          <UButton color="warning" :loading="busy" @click="applyMute">确认禁言</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

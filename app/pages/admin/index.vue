<script setup lang="ts">
import type { AdminAppeal, AdminReport } from '~/types/api'
import { P, useAdmin } from '~/composables/useAdmin'
import { permissionLabel, relativeTime, reportStatus, appealStatus } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const reports = ref<AdminReport[]>([])
const appeals = ref<AdminAppeal[]>([])

const stats = computed(() => admin.consoleData.value?.stats ?? {
  pendingReports: 0, pendingAppeals: 0, bannedUsers: 0, activeMutes: 0,
  clients: 0, sections: 0, topics: 0, roles: 0
})
const permissions = computed(() => admin.consoleData.value?.permissions ?? [])

const quickActions = computed(() => [
  { label: '处理举报', to: '/admin/reports', icon: 'i-lucide-flag', show: admin.can(P.reportHandle) },
  { label: '复核申诉', to: '/admin/appeals', icon: 'i-lucide-file-check', show: admin.can(P.appealHandle) },
  { label: '用户风控', to: '/admin/users', icon: 'i-lucide-shield-alert', show: admin.canAny([P.userBan, P.userMute]) },
  { label: '角色授权', to: '/admin/roles', icon: 'i-lucide-key-round', show: admin.can(P.roleAssign) },
  { label: '版区设置', to: '/admin/sections', icon: 'i-lucide-grid-2x2', show: admin.can(P.sectionManage) },
  { label: '应用接入', to: '/admin/clients', icon: 'i-lucide-boxes', show: admin.can(P.clientManage) }
].filter(a => a.show))

async function loadQueues() {
  const tasks: Array<Promise<void>> = []
  if (admin.can(P.reportHandle)) {
    tasks.push(admin.call<AdminReport[]>('/api/admin/reports?status=0').then(v => { reports.value = v.slice(0, 5) }).catch(() => {}))
  }
  if (admin.can(P.appealHandle)) {
    tasks.push(admin.call<AdminAppeal[]>('/api/admin/appeals?status=0').then(v => { appeals.value = v.slice(0, 5) }).catch(() => {}))
  }
  await Promise.all(tasks)
}

async function refresh() {
  await admin.loadConsole(true)
  await loadQueues()
}

onMounted(loadQueues)
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="WORKSPACE / 治理概览"
      title="一切秩序，尽在掌握"
      description="待办队列、治理资产与权限概况集中在这一屏。"
    >
      <template #actions>
        <UButton variant="outline" color="neutral" size="sm" :loading="admin.loading.value" @click="refresh">
          <UIcon name="i-lucide-refresh-cw" class="h-3.5 w-3.5" />
          刷新
        </UButton>
      </template>
    </AdminPageHeader>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard label="待处理举报" :value="stats.pendingReports" hint="进入举报队列逐条处置" icon="i-lucide-flag" tone="rose" to="/admin/reports" />
      <AdminStatCard label="待复核申诉" :value="stats.pendingAppeals" hint="复核封禁后的解封申请" icon="i-lucide-file-check" tone="amber" to="/admin/appeals" />
      <AdminStatCard label="封禁账号" :value="stats.bannedUsers" hint="实时拦截访问与刷新令牌" icon="i-lucide-shield-alert" tone="violet" to="/admin/users" />
      <AdminStatCard label="生效禁言" :value="stats.activeMutes" hint="含全站与版区禁言" icon="i-lucide-volume-x" tone="mint" to="/admin/users" />
    </div>

    <div class="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,.75fr)]">
      <div class="space-y-5">
        <AdminPanel class="admin-panel--flush">
          <template #header>
            <div class="eyebrow">PENDING / 最新待办</div>
            <NuxtLink to="/admin/reports" class="ml-auto text-[10px] muted hover:text-[var(--paper)]">查看全部 →</NuxtLink>
          </template>
          <div class="overflow-x-auto">
            <table class="data-table">
              <thead><tr><th>类型</th><th>编号</th><th>摘要</th><th>提交时间</th><th>状态</th></tr></thead>
              <tbody>
                <tr v-for="r in reports" :key="`r-${r.id}`">
                  <td><span class="chip chip--rose">举报</span></td>
                  <td class="font-mono text-[10px] muted">#{{ r.id }}</td>
                  <td class="max-w-[240px] truncate text-[11px]">{{ r.reason }} · {{ r.description || '无补充说明' }}</td>
                  <td class="text-[10px] muted">{{ relativeTime(r.createdAt) }}</td>
                  <td><span class="chip" :class="reportStatus(r.status).tone === 'rose' ? 'chip--rose' : 'chip--amber'">{{ reportStatus(r.status).label }}</span></td>
                </tr>
                <tr v-for="a in appeals" :key="`a-${a.id}`">
                  <td><span class="chip chip--amber">申诉</span></td>
                  <td class="font-mono text-[10px] muted">#{{ a.id }}</td>
                  <td class="max-w-[240px] truncate text-[11px]">用户 {{ a.userId }} · {{ a.description }}</td>
                  <td class="text-[10px] muted">{{ relativeTime(a.createdAt) }}</td>
                  <td><span class="chip chip--amber">{{ appealStatus(a.status).label }}</span></td>
                </tr>
                <tr v-if="!reports.length && !appeals.length">
                  <td colspan="5" class="py-14 text-center text-[11px] muted">当前没有可见的待办事项。</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminPanel>

        <AdminPanel>
          <template #header>
            <div class="eyebrow">QUICK ACTIONS / 快捷入口</div>
          </template>
          <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <NuxtLink
              v-for="action in quickActions"
              :key="action.to"
              :to="action.to"
              class="flex items-center gap-3 rounded-xl border hairline px-4 py-3.5 text-[11px] transition-colors hover:border-[var(--hair-strong)] hover:bg-[var(--veil)]"
            >
              <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--violet)]/10 text-[var(--violet)]">
                <UIcon :name="action.icon" class="h-4 w-4" />
              </span>
              {{ action.label }}
              <UIcon name="i-lucide-arrow-up-right" class="ml-auto h-3 w-3 opacity-45" />
            </NuxtLink>
          </div>
        </AdminPanel>
      </div>

      <div class="space-y-5">
        <div class="grid grid-cols-2 gap-3">
          <AdminStatCard label="版区" :value="stats.sections" hint="含停用版区" icon="i-lucide-grid-2x2" tone="mint" to="/admin/sections" />
          <AdminStatCard label="主题" :value="stats.topics" hint="有效主题总数" icon="i-lucide-message-square" tone="violet" to="/admin/topics" />
          <AdminStatCard label="客户端" :value="stats.clients" hint="开放平台接入" icon="i-lucide-boxes" tone="amber" to="/admin/clients" />
          <AdminStatCard label="角色" :value="stats.roles" hint="权限角色总数" icon="i-lucide-key-round" tone="rose" to="/admin/roles" />
        </div>

        <AdminPanel>
          <template #header>
            <div class="eyebrow">ACCESS / 我的权限</div>
            <span class="ml-auto font-mono text-[9px] muted">{{ permissions.length }} POINTS</span>
          </template>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="p in permissions" :key="p" class="chip !py-1 !text-[9px]">{{ permissionLabel(p) }}</span>
            <span v-if="!permissions.length" class="text-[10px] muted">暂无权限点</span>
          </div>
          <div class="mt-5 border-t hairline pt-4 text-[10px] leading-5 muted">
            权限点由角色授予，超管白名单独立兜底。所有写操作均由后端二次校验，前端仅做入口收敛。
          </div>
        </AdminPanel>

        <AdminPanel>
          <template #header><div class="eyebrow">SYSTEM / 运行状态</div></template>
          <div class="space-y-3 text-[10px]">
            <div class="flex items-center justify-between"><span class="muted">权限快照</span><span class="text-[var(--mint)]">已同步</span></div>
            <div class="flex items-center justify-between"><span class="muted">令牌校验</span><span class="text-[var(--mint)]">Bearer · JWT</span></div>
            <div class="flex items-center justify-between"><span class="muted">最近同步</span><span class="font-mono">{{ admin.consoleData.value?.generatedAt || '—' }}</span></div>
          </div>
        </AdminPanel>
      </div>
    </div>
  </div>
</template>

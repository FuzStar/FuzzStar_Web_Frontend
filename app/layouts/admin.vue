<script setup lang="ts">
import { P } from '~/composables/useAdmin'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const admin = useAdmin()
const sidebarOpen = ref(false)

interface NavItem {
  label: string
  to: string
  icon: string
  perms: string[]
  badge?: keyof import('~/types/api').AdminStats
}
interface NavGroup { label: string, items: NavItem[] }

const groups: NavGroup[] = [
  {
    label: '工作台',
    items: [{ label: '治理概览', to: '/admin', icon: 'i-lucide-layout-dashboard', perms: [] }]
  },
  {
    label: '内容治理',
    items: [
      { label: '举报处理', to: '/admin/reports', icon: 'i-lucide-flag', perms: [P.reportHandle], badge: 'pendingReports' },
      { label: '申诉复核', to: '/admin/appeals', icon: 'i-lucide-file-check', perms: [P.appealHandle], badge: 'pendingAppeals' },
      { label: '版区管理', to: '/admin/sections', icon: 'i-lucide-grid-2x2', perms: [P.sectionManage] },
      { label: '主题审核', to: '/admin/topics', icon: 'i-lucide-message-square', perms: [P.topicPin, P.topicLock, P.contentManage] }
    ]
  },
  {
    label: '身份与权限',
    items: [
      { label: '用户风控', to: '/admin/users', icon: 'i-lucide-shield-alert', perms: [P.userBan, P.userMute], badge: 'bannedUsers' },
      { label: '角色授权', to: '/admin/roles', icon: 'i-lucide-key-round', perms: [P.roleAssign] }
    ]
  },
  {
    label: '生态',
    items: [{ label: '开放平台', to: '/admin/clients', icon: 'i-lucide-boxes', perms: [P.clientManage], badge: 'clients' }]
  }
]

function visible(item: NavItem) {
  return item.perms.length === 0 || admin.canAny(item.perms)
}

function badgeOf(item: NavItem): number {
  if (!item.badge || !admin.consoleData.value) return 0
  return admin.consoleData.value.stats[item.badge] || 0
}

const currentTitle = computed(() => {
  for (const group of groups) {
    const item = group.items.find(i => i.to === route.path)
    if (item) return item.label
  }
  return '治理台'
})

const ready = ref(false)
const denied = ref(false)

async function logout() {
  await auth.logout()
  admin.clear()
  await router.push('/')
}

onMounted(async () => {
  auth.hydrate()
  if (!auth.isLogged) {
    toast.add({ title: '请先登录', description: '治理台需要管理员权限', color: 'warning' })
    await router.replace(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  await auth.fetchMe()
  const data = await admin.loadConsole(true)
  denied.value = !data
  ready.value = true
})
</script>

<template>
  <div class="admin-shell">
    <div v-if="sidebarOpen" class="admin-scrim md:hidden" @click="sidebarOpen = false" />

    <aside class="admin-sidebar" :class="sidebarOpen ? 'admin-sidebar--open' : ''">
      <div class="admin-brand">
        <StarMark :size="30" />
        <div>
          <div class="text-[13px] font-semibold tracking-[.16em] text-[var(--paper)]">星绒社区</div>
          <div class="mt-1 text-[9px] tracking-[.3em] muted">CONTROL CENTER</div>
        </div>
        <button class="ml-auto md:hidden" aria-label="关闭菜单" @click="sidebarOpen = false">
          <UIcon name="i-lucide-x" class="h-4 w-4 muted" />
        </button>
      </div>

      <nav class="admin-nav">
        <div v-for="group in groups" :key="group.label" class="mb-7">
          <div class="admin-nav__label">{{ group.label }}</div>
          <NuxtLink
            v-for="item in group.items.filter(visible)"
            :key="item.to"
            :to="item.to"
            class="admin-nav__item"
            :class="route.path === item.to ? 'admin-nav__item--active' : ''"
            @click="sidebarOpen = false"
          >
            <UIcon :name="item.icon" class="h-4 w-4 shrink-0 opacity-75" />
            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
            <span v-if="badgeOf(item)" class="admin-nav__badge">{{ badgeOf(item) }}</span>
          </NuxtLink>
        </div>
      </nav>

      <div class="admin-sidebar__foot">
        <div class="flex items-center gap-2 text-[10px]">
          <span class="dot pulse-soft" />
          <span class="muted">所有操作均写入权限审计</span>
        </div>
        <NuxtLink to="/" class="mt-3 flex items-center gap-2 text-[11px] muted hover:text-[var(--paper)]">
          <UIcon name="i-lucide-arrow-left" class="h-3.5 w-3.5" />
          返回社区前台
        </NuxtLink>
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-topbar">
        <div class="flex min-w-0 items-center gap-3">
          <button class="md:hidden" aria-label="打开菜单" @click="sidebarOpen = true">
            <UIcon name="i-lucide-menu" class="h-5 w-5" />
          </button>
          <div class="hidden items-center gap-2 text-[11px] muted sm:flex">
            <span>治理台</span>
            <UIcon name="i-lucide-chevron-right" class="h-3 w-3 opacity-50" />
            <span class="text-[var(--paper)]">{{ currentTitle }}</span>
          </div>
          <div class="sm:hidden text-xs text-[var(--paper)]">{{ currentTitle }}</div>
        </div>

        <div class="ml-auto flex items-center gap-2 sm:gap-3">
          <NuxtLink to="/explore" class="admin-topbar__search hidden md:flex">
            <UIcon name="i-lucide-search" class="h-3.5 w-3.5" />
            <span>搜索全站</span>
            <kbd class="ml-auto font-mono text-[9px] opacity-50">/</kbd>
          </NuxtLink>
          <ThemeToggle />
          <button class="admin-icon-btn" title="刷新概览" @click="admin.loadConsole(true)">
            <UIcon name="i-lucide-refresh-cw" class="h-4 w-4" :class="admin.loading.value ? 'animate-spin' : ''" />
          </button>
          <NuxtLink to="/notifications" class="admin-icon-btn">
            <UIcon name="i-lucide-bell" class="h-4 w-4" />
          </NuxtLink>
          <UDropdownMenu
            :items="[[
              { label: '我的主页', icon: 'i-lucide-user', to: `/u/${auth.userId}` },
              { label: '返回前台', icon: 'i-lucide-home', to: '/' },
              { label: '退出登录', icon: 'i-lucide-log-out', onSelect: logout }
            ]]"
          >
            <button class="admin-user-chip">
              <UserBubble :name="auth.me?.username" :nickname="auth.me?.nickname" size="sm" />
              <span class="hidden max-w-24 truncate text-[11px] sm:block">{{ auth.displayName }}</span>
              <UIcon name="i-lucide-chevron-down" class="h-3 w-3 muted" />
            </button>
          </UDropdownMenu>
        </div>
      </header>

      <main class="admin-content">
        <div v-if="!ready" class="space-y-3">
          <div v-for="i in 5" :key="i" class="h-16 animate-pulse rounded-xl bg-[var(--veil)]" />
        </div>
        <div v-else-if="denied" class="admin-panel px-6 py-16 text-center">
          <div class="display text-2xl">权限不足</div>
          <p class="mt-3 text-xs muted">{{ admin.error.value || '当前账号没有管理台访问权限。' }}</p>
          <div class="mt-6 flex justify-center gap-3">
            <UButton variant="outline" @click="admin.loadConsole(true)">重试</UButton>
            <UButton variant="ghost" color="neutral" @click="router.push('/')">返回首页</UButton>
          </div>
        </div>
        <slot v-else />
      </main>
    </div>
  </div>
</template>

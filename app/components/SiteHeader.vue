<script setup lang="ts">
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const unread = ref(0)

const links = [
  { to: '/', label: '首页', hint: '01' },
  { to: '/explore', label: '发现', hint: '02' },
  { to: '/forum', label: '论坛', hint: '03' },
  { to: '/notifications', label: '信号', hint: '04' }
]

async function loadUnread() {
  if (!auth.isLogged) return
  try {
    const { get } = useApi()
    const data = await get<{ count: number }>('/api/notifications/unread-count')
    unread.value = Number(data?.count ?? 0)
  } catch { unread.value = 0 }
}

onMounted(() => {
  auth.hydrate()
  auth.fetchMe()
  loadUnread()
})

watch(() => auth.isLogged, () => loadUnread())

async function logout() {
  await auth.logout()
  await router.push('/')
}
</script>

<template>
  <header class="sticky top-0 z-50 border-b hairline bg-[var(--chrome)] backdrop-blur-xl">
    <div class="mx-auto flex h-[68px] max-w-[1320px] items-center gap-6 px-5 lg:px-8">
      <NuxtLink to="/" class="group flex items-center gap-2.5 shrink-0">
        <StarMark :size="32" />
        <span class="leading-none">
          <span class="block text-[15px] font-semibold tracking-[.14em]">星绒社区</span>
          <span class="block mt-1 text-[9px] tracking-[.32em] muted">XINGRONG COMMUNITY</span>
        </span>
      </NuxtLink>

      <nav class="hidden lg:flex items-center gap-1 ml-6">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="relative px-3.5 py-2 text-[13px] transition-colors"
          :class="route.path === link.to ? 'text-[var(--paper)]' : 'muted hover:text-[var(--paper)]'"
        >
          <span class="mr-1.5 font-mono text-[9px] opacity-45">{{ link.hint }}</span>{{ link.label }}
          <span
            v-if="route.path === link.to"
            class="absolute -bottom-[13px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[var(--amber)] shadow-[0_0_10px_var(--amber)]"
          />
          <span
            v-if="link.to === '/notifications' && unread > 0"
            class="absolute -right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--rose)]"
          />
        </NuxtLink>
      </nav>

      <div class="flex-1" />

      <NuxtLink to="/explore" class="hidden lg:flex items-center gap-2 chip hover:border-[var(--hair-strong)] tactile">
        <UIcon name="i-lucide-search" class="h-3.5 w-3.5" />
        <span>搜索社区</span>
        <kbd class="ml-4 font-mono text-[9px] opacity-60">/</kbd>
      </NuxtLink>

      <ThemeToggle />

      <template v-if="auth.isLogged">
        <NuxtLink to="/notifications" class="relative lg:hidden">
          <UIcon name="i-lucide-bell" class="h-5 w-5" />
          <span v-if="unread > 0" class="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--rose)]" />
        </NuxtLink>
        <UDropdownMenu
          :items="[[
            { label: '我的星图', icon: 'i-lucide-user', to: `/u/${auth.userId}` },
            { label: '信号中心', icon: 'i-lucide-bell', to: '/notifications' },
            { label: '治理台', icon: 'i-lucide-shield', to: '/admin' },
            { label: '退出登录', icon: 'i-lucide-log-out', onSelect: logout }
          ]]"
        >
          <button class="flex items-center gap-2 rounded-full border hairline py-1 pl-1 pr-3 tactile">
            <UserBubble :name="auth.me?.username" :nickname="auth.me?.nickname" size="sm" />
            <span class="hidden max-w-24 truncate text-xs sm:block">{{ auth.displayName }}</span>
            <UIcon name="i-lucide-chevron-down" class="h-3 w-3 muted" />
          </button>
        </UDropdownMenu>
      </template>
      <template v-else>
        <NuxtLink to="/login" class="hidden sm:block text-xs muted hover:text-[var(--paper)]">登录</NuxtLink>
        <NuxtLink to="/register">
          <UButton size="sm" variant="outline" color="primary" class="!rounded-full">加入社区</UButton>
        </NuxtLink>
      </template>
    </div>

    <nav class="flex lg:hidden gap-1 overflow-x-auto border-t hairline px-4 py-2">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="shrink-0 rounded-full px-3 py-1 text-xs"
        :class="route.path === link.to ? 'bg-[var(--veil-strong)] text-[var(--paper)]' : 'muted'"
      >{{ link.label }}</NuxtLink>
    </nav>
  </header>
</template>

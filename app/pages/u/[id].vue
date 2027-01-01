<script setup lang="ts">
import type { ProfileView, FeedItem } from '~/types/api'
import { demoPosts, demoFallbackEnabled } from '~/composables/useDemo'

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()
const userId = computed(() => Number(route.params.id))
const profile = ref<ProfileView | null>(null)
const posts = ref<FeedItem[]>([])
const stats = ref({ followers: 0, following: 0 })
const loading = ref(true)
const demoMode = ref(false)
const loadError = ref('')
const showEdit = ref(false)
const editForm = reactive({ species: '', furColors: '', gender: '', backstory: '' })

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    profile.value = await get<ProfileView>(`/api/profile/${userId.value}`)
    posts.value = await get<FeedItem[]>(`/api/users/${userId.value}/posts`)
    stats.value = await get<{ followers: number, following: number }>(`/api/users/${userId.value}/follow-stats`)
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      profile.value = {
        userId: userId.value, username: 'moss_fox', nickname: '苔原狐', species: '赤狐',
        furColors: ['苔原绿', '暮蓝'], gender: '未设定',
        backstory: '在城郊湿地长大的狐狸。喜欢凌晨散步、收集霜花，以及把没说完的话画进速写本。',
        avatarUrl: null, privacy: 0, updatedAt: '2026-12-05T10:00:00'
      }
      posts.value = demoPosts.slice(0, 2)
      stats.value = { followers: 128, following: 64 }
      demoMode.value = true
    } else {
      profile.value = null
      posts.value = []
      stats.value = { followers: 0, following: 0 }
      demoMode.value = false
      loadError.value = (error as Error).message || '主页加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

async function follow() {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能关注', color: 'warning' })
    return
  }
  try {
    const { post } = useApi()
    const res = await post<{ following: boolean, followers: number }>(`/api/users/${userId.value}/follow`)
    stats.value.followers = res.followers
    toast.add({ title: res.following ? '已关注' : '已取消关注', color: 'success' })
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  }
}

async function saveProfile() {
  try {
    const { request } = useApi()
    const updated = await request<ProfileView>('/api/profile', {
      method: 'PUT',
      body: {
        species: editForm.species || null,
        furColors: editForm.furColors.split(/[,，\s]+/).filter(Boolean),
        gender: editForm.gender || null,
        backstory: editForm.backstory || null
      }
    })
    profile.value = updated
    showEdit.value = false
    toast.add({ title: '兽设档案已更新', color: 'success' })
  } catch (error) {
    toast.add({ title: '保存失败', description: (error as Error).message, color: 'error' })
  }
}

onMounted(() => {
  auth.hydrate()
  load()
})

watch(profile, (p) => {
  if (p) {
    editForm.species = p.species || ''
    editForm.furColors = (p.furColors || []).join('，')
    editForm.gender = p.gender || ''
    editForm.backstory = p.backstory || ''
  }
})
</script>

<template>
  <div v-if="loading" class="h-96 animate-pulse rounded-2xl bg-[var(--veil)]" />
  <div v-else-if="loadError">
    <LoadError :message="loadError" />
    <div class="mt-4 text-center"><UButton variant="outline" size="sm" @click="load">重新加载</UButton></div>
  </div>

  <div v-else-if="profile" class="space-y-10">
    <section class="relative overflow-hidden rounded-[4px_28px_4px_28px] border hairline bg-[linear-gradient(120deg,rgba(155,140,255,.14),rgba(255,184,107,.06)_55%,transparent)] px-6 py-10 sm:px-10">
      <div class="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[var(--violet)]/15" />
      <div class="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full border border-[var(--amber)]/10" />
      <div class="relative flex flex-col gap-6 sm:flex-row sm:items-end">
        <div class="grid h-24 w-24 shrink-0 place-items-center rounded-[28px_4px_28px_4px] border border-[var(--violet)]/30 bg-[#100e1f] text-3xl display">
          {{ (profile.nickname || profile.username).slice(0, 1) }}
        </div>
        <div class="min-w-0 flex-1">
          <div class="eyebrow">PROFILE / 兽设档案</div>
          <h1 class="display mt-2 text-4xl">{{ profile.nickname || profile.username }}</h1>
          <p class="mt-1 text-xs muted">@{{ profile.username }} · #{{ profile.userId }}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <span v-if="profile.species" class="chip chip--violet">{{ profile.species }}</span>
            <span v-for="c in profile.furColors" :key="c" class="chip chip--mint">{{ c }}</span>
            <span v-if="profile.gender" class="chip">{{ profile.gender }}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-3">
          <UButton v-if="auth.userId === profile.userId" variant="outline" color="primary" @click="showEdit = true">编辑档案</UButton>
          <UButton v-else @click="follow">关注</UButton>
        </div>
      </div>

      <div class="relative mt-8 flex gap-8 border-t hairline pt-5">
        <div><span class="font-mono text-lg">{{ stats.followers }}</span><span class="ml-2 text-[10px] muted">关注者</span></div>
        <div><span class="font-mono text-lg">{{ stats.following }}</span><span class="ml-2 text-[10px] muted">正在关注</span></div>
        <div><span class="font-mono text-lg">{{ posts.length }}</span><span class="ml-2 text-[10px] muted">动态</span></div>
        <span v-if="demoMode" class="chip chip--amber ml-auto">演示档案</span>
      </div>
    </section>

    <div class="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="space-y-5">
        <div class="ink-panel ink-panel--flip px-5 py-6">
          <div class="eyebrow mb-4">BACKSTORY</div>
          <p class="whitespace-pre-wrap text-xs leading-7 text-[var(--paper)]">
            {{ profile.backstory || '这只兽还没有写下自己的故事。' }}
          </p>
        </div>
        <div class="ink-panel px-5 py-6">
          <div class="eyebrow mb-3">LAST UPDATED</div>
          <div class="font-mono text-[11px] muted mono-num">{{ profile.updatedAt || '—' }}</div>
          <div class="mt-4 text-[10px] leading-5 muted">档案隐私级别：{{ profile.privacy }}</div>
        </div>
      </aside>

      <section>
        <div class="star-divider mb-6">ORBITS / 发出的信号</div>
        <div class="space-y-4">
          <PostCard v-for="(p, i) in posts" :key="p.postId" :post="p" :index="i" :demo="demoMode" @like="() => {}" @comment="() => {}" @react="() => {}" />
          <div v-if="!posts.length" class="ink-panel px-6 py-14 text-center text-xs muted">还没有留下动态。</div>
        </div>
      </section>
    </div>

    <UModal v-model:open="showEdit">
      <div class="p-6">
        <div class="eyebrow mb-2">EDIT / 重写档案</div>
        <h3 class="display text-2xl">描绘你的兽设</h3>
        <div class="mt-6 space-y-4">
          <input v-model="editForm.species" placeholder="物种，例如：赤狐" class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none">
          <input v-model="editForm.furColors" placeholder="毛色，用逗号分隔" class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none">
          <input v-model="editForm.gender" placeholder="性别 / 设定性别" class="w-full rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs outline-none">
          <textarea v-model="editForm.backstory" rows="5" placeholder="背景故事……" class="w-full resize-none rounded-xl border hairline bg-[var(--field)] px-3 py-2.5 text-xs leading-6 outline-none" />
        </div>
        <div class="mt-7 flex justify-end gap-3">
          <UButton variant="ghost" color="neutral" @click="showEdit = false">取消</UButton>
          <UButton @click="saveProfile">保存</UButton>
        </div>
      </div>
    </UModal>
  </div>
</template>

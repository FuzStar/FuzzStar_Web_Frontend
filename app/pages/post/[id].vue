<script setup lang="ts">
import type { FeedItem, CommentView } from '~/types/api'
import { demoPosts, demoFallbackEnabled } from '~/composables/useDemo'

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()
const postId = computed(() => Number(route.params.id))
const post = ref<FeedItem | null>(null)
const comments = ref<CommentView[]>([])
const text = ref('')
const busy = ref(false)
const loading = ref(true)
const demoMode = ref(false)
const loadError = ref('')

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const { get } = useApi()
    post.value = await get<FeedItem>(`/api/posts/${postId.value}`)
    comments.value = await get<CommentView[]>(`/api/posts/${postId.value}/comments`)
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      post.value = demoPosts.find(p => p.postId === postId.value) || demoPosts[0]!
      comments.value = [
        { id: 1, postId: 8801, userId: 102, username: 'ink_wolf', nickname: '墨狼', content: '这个冷绿真的好看，像凌晨的湿地。', likeCount: 6, createdAt: '2026-12-05T09:40:00' },
        { id: 2, postId: 8801, userId: 103, username: 'saffron_cat', nickname: '藏红花猫', content: '想要同款配色参数！', likeCount: 2, createdAt: '2026-12-05T10:12:00' }
      ]
      demoMode.value = true
    } else {
      post.value = null
      comments.value = []
      demoMode.value = false
      loadError.value = (error as Error).message || '动态加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

async function sendComment() {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能评论', color: 'warning' })
    return
  }
  if (!text.value.trim()) return
  busy.value = true
  try {
    const { post: send } = useApi()
    const created = await send<CommentView>('/api/comments', {
      postId: postId.value,
      content: text.value.trim()
    })
    comments.value.push(created)
    text.value = ''
    if (post.value) post.value.commentCount += 1
  } catch (error) {
    toast.add({ title: '评论失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function like() {
  if (!post.value || !auth.isLogged) return
  try {
    const { post: send } = useApi()
    const res = await send<{ liked: boolean, count: number }>(`/api/posts/${post.value.postId}/like`)
    post.value.likeCount = res.count
  } catch { /* 忽略 */ }
}

onMounted(() => { auth.hydrate(); load() })
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <NuxtLink to="/" class="mb-8 inline-flex items-center gap-2 text-[11px] muted hover:text-[var(--paper)]">
      <UIcon name="i-lucide-arrow-left" class="h-3.5 w-3.5" /> 返回社区
    </NuxtLink>

    <div v-if="loading" class="h-80 animate-pulse rounded-2xl bg-[var(--veil)]" />
    <div v-else-if="loadError">
      <LoadError :message="loadError" />
      <div class="mt-4 text-center"><UButton variant="outline" size="sm" @click="load">重新加载</UButton></div>
    </div>
    <template v-else-if="post">
      <PostCard :post="post" :demo="demoMode" @like="like" @comment="() => {}" @react="() => {}" />

      <section class="mt-10">
        <div class="star-divider mb-6">{{ comments.length }} 条回声</div>
        <div class="space-y-3">
          <div v-for="c in comments" :key="c.id" class="ink-panel ink-panel--flip flex gap-3 px-5 py-4">
            <UserBubble :name="c.username" :nickname="c.nickname" size="sm" />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-medium">{{ c.nickname || c.username }}</span>
                <span class="text-[10px] muted">@{{ c.username }}</span>
                <span class="flex-1" />
                <span class="text-[10px] muted">{{ relativeTime(c.createdAt) }}</span>
              </div>
              <p class="mt-2 whitespace-pre-wrap text-[12px] leading-6 text-[var(--paper)]">{{ c.content }}</p>
            </div>
          </div>
          <div v-if="!comments.length" class="ink-panel px-6 py-10 text-center text-xs muted">还没有人回应。来说第一句吧。</div>
        </div>

        <div class="ink-panel mt-6 px-5 py-5">
          <textarea v-model="text" rows="3" placeholder="留下一句回声……"
            class="w-full resize-none rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs leading-6 outline-none focus:border-[var(--violet)]/60" />
          <div class="mt-3 flex justify-end">
            <UButton size="sm" :loading="busy" :disabled="!text.trim()" @click="sendComment">发送评论</UButton>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { TopicDetail, ReplyView } from '~/types/api'
import { demoFallbackEnabled } from '~/composables/useDemo'

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()
const topicId = computed(() => Number(route.params.id))
const topic = ref<TopicDetail | null>(null)
const replies = ref<ReplyView[]>([])
const loading = ref(true)
const replyText = ref('')
const replyTo = ref<number | null>(null)
const busy = ref(false)
const demoMode = ref(false)
const loadError = ref('')
const bookmarked = ref(false)

const demoDetail: TopicDetail = {
  id: 9001, sectionId: 2, authorId: 101, username: 'moss_fox', nickname: '苔原狐',
  title: '你们怎么处理兽设的「第二性格」？', tags: ['设定', '讨论'],
  pinned: true, locked: false, replyCount: 42, likeCount: 66, reactions: {}, myReaction: null,
  viewCount: 1024, score: 210, solved: false,
  contentMd: '最近在整理旧设定，发现同一只兽在不同上下文里会呈现完全不同的气质。\n\n**我自己的做法是**：给第二性格留一个视觉锚点——比如尾巴尖的颜色、瞳孔里的星点，只有在夜里才出现。\n\n你们会怎么处理这种「一体的两面」？',
  solvedReplyId: null, lastReplyAt: '2026-12-05T10:00:00', createdAt: '2026-12-04T12:00:00', updatedAt: '2026-12-04T12:00:00'
}

const demoReplies: ReplyView[] = [
  { id: 1, topicId: 9001, authorId: 104, username: 'night_owl', nickname: '夜枭', replyToId: null, floorNo: 1, contentMd: '我会把第二性格想象成尾巴尖的颜色，只有在夜里才显现。', likeCount: 12, reactions: {}, myReaction: null, accepted: false, createdAt: '2026-12-04T13:00:00' },
  { id: 2, topicId: 9001, authorId: 102, username: 'ink_wolf', nickname: '墨狼', replyToId: 1, floorNo: 2, contentMd: '这个想法好棒。我的设定里第二性格是「尾巴会自己说话」，平时安静得不行。', likeCount: 8, reactions: {}, myReaction: null, accepted: false, createdAt: '2026-12-04T14:20:00' }
]

const html = computed(() => renderMarkdown(topic.value?.contentMd))
// 仅主题作者本人可采纳/取消采纳，普通登录用户没有该权限
const canAccept = computed(() => auth.isLogged && auth.userId > 0 && topic.value?.authorId === auth.userId)

async function load() {
  loading.value = true
  loadError.value = ''
  if (!Number.isFinite(topicId.value) || topicId.value <= 0) {
    topic.value = null
    replies.value = []
    loading.value = false
    demoMode.value = false
    loadError.value = '无效的主题编号。'
    return
  }
  try {
    const { get } = useApi()
    topic.value = await get<TopicDetail>(`/api/forum/topics/${topicId.value}`)
    replies.value = await get<ReplyView[]>(`/api/forum/topics/${topicId.value}/replies`)
    demoMode.value = false
  } catch (error) {
    if (demoFallbackEnabled()) {
      topic.value = demoDetail
      replies.value = demoReplies
      demoMode.value = true
    } else {
      topic.value = null
      replies.value = []
      demoMode.value = false
      loadError.value = (error as Error).message || '主题加载失败，请稍后重试。'
    }
  } finally {
    loading.value = false
  }
}

async function sendReply() {
  if (!auth.isLogged) {
    toast.add({ title: '登录后才能回复', color: 'warning' })
    return
  }
  if (!replyText.value.trim() || demoMode.value) return
  busy.value = true
  try {
    const { post } = useApi()
    const created = await post<ReplyView>(`/api/forum/topics/${topicId.value}/replies`, {
      contentMd: replyText.value.trim(),
      ...(replyTo.value ? { replyToId: replyTo.value } : {})
    })
    replies.value.push(created)
    replyText.value = ''
    replyTo.value = null
    if (topic.value) topic.value.replyCount += 1
    toast.add({ title: '回复已送达', color: 'success' })
  } catch (error) {
    toast.add({ title: '回复失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function accept(reply: ReplyView) {
  if (!canAccept.value || demoMode.value) return
  try {
    const { put, del } = useApi()
    if (reply.accepted) {
      await del(`/api/forum/topics/${topicId.value}/solution`)
    } else {
      await put(`/api/forum/topics/${topicId.value}/solutions/${reply.id}`)
    }
    replies.value.forEach(r => { r.accepted = r.id === reply.id ? !reply.accepted : false })
    if (topic.value) topic.value.solved = !reply.accepted
    toast.add({ title: reply.accepted ? '已取消采纳' : '已采纳为答案', color: 'success' })
  } catch (error) {
    toast.add({ title: '操作失败', description: (error as Error).message, color: 'error' })
  }
}

async function toggleBookmark() {
  if (!auth.isLogged || demoMode.value) return
  try {
    const { post } = useApi()
    const res = await post<{ bookmarked: boolean }>(`/api/forum/topics/${topicId.value}/bookmark`)
    bookmarked.value = res.bookmarked
  } catch { /* 忽略 */ }
}

onMounted(() => { auth.hydrate(); load() })
</script>

<template>
  <div v-if="loading" class="space-y-4">
    <div class="h-12 w-2/3 animate-pulse rounded-lg bg-[var(--veil)]" />
    <div class="h-64 animate-pulse rounded-2xl bg-[var(--veil)]" />
  </div>

  <div v-else-if="loadError" class="mx-auto max-w-4xl">
    <LoadError :message="loadError" />
    <div class="mt-4 text-center">
      <UButton variant="outline" size="sm" @click="load">重新加载</UButton>
    </div>
  </div>

  <div v-else-if="topic" class="mx-auto max-w-4xl">
    <div class="mb-8 flex items-center gap-2 text-[11px] muted">
      <NuxtLink to="/forum" class="hover:text-[var(--paper)]">论坛</NuxtLink>
      <span>/</span>
      <NuxtLink :to="`/forum?section=${topic.sectionId}`" class="hover:text-[var(--paper)]">版区 {{ topic.sectionId }}</NuxtLink>
      <span>/</span><span>主题 #{{ topic.id }}</span>
    </div>

    <article class="ink-panel px-6 py-8 sm:px-10 sm:py-10">
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="topic.pinned" class="chip chip--amber">置顶</span>
        <span v-if="topic.locked" class="chip">已锁定</span>
        <span v-if="topic.solved" class="chip chip--mint">已解决</span>
        <span v-if="demoMode" class="chip chip--amber">演示</span>
        <span v-for="tag in topic.tags" :key="tag" class="chip chip--violet">#{{ tag }}</span>
      </div>

      <h1 class="display mt-5 text-[clamp(2rem,4vw,3.4rem)] leading-tight">{{ topic.title }}</h1>

      <div class="mt-6 flex flex-wrap items-center gap-3 border-b hairline pb-6">
        <UserBubble :name="topic.username" :nickname="topic.nickname" />
        <div>
          <div class="text-xs">{{ topic.nickname || topic.username }}</div>
          <div class="text-[10px] muted">@{{ topic.username }} · {{ relativeTime(topic.createdAt) }}</div>
        </div>
        <span class="flex-1" />
        <span class="text-[10px] muted mono-num">{{ topic.viewCount }} 浏览 · {{ topic.replyCount }} 回复</span>
      </div>

      <!-- Markdown 原文由前端渲染 -->
      <div class="prose-star mt-8 text-[14px] leading-[1.95] text-[var(--paper)]" v-html="html" />

      <footer class="mt-10 flex flex-wrap items-center gap-2 border-t hairline pt-6">
        <UButton variant="outline" color="neutral" size="sm" @click="toggleBookmark">
          <UIcon name="i-lucide-bookmark" class="h-3.5 w-3.5" /> 收藏
        </UButton>
        <span class="chip"><UIcon name="i-lucide-heart" class="h-3.5 w-3.5" /> {{ topic.likeCount }}</span>
        <span class="flex-1" />
        <span class="font-mono text-[10px] muted">LAST ORBIT · {{ relativeTime(topic.lastReplyAt) }}</span>
      </footer>
    </article>

    <section class="mt-12">
      <div class="star-divider mb-6">{{ replies.length }} 条回复</div>
      <div class="space-y-3">
        <article
          v-for="r in replies"
          :key="r.id"
          class="ink-panel px-5 py-5"
          :class="r.accepted ? '!border-[var(--mint)]/40' : ''"
        >
          <div class="flex items-start gap-4">
            <UserBubble :name="r.username" :nickname="r.nickname" size="sm" />
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-medium">{{ r.nickname || r.username }}</span>
                <span class="text-[10px] muted">@{{ r.username }} · {{ r.floorNo }}F</span>
                <span v-if="r.accepted" class="chip chip--mint !py-0.5 !text-[9px]">已采纳</span>
                <span class="flex-1" />
                <span class="text-[10px] muted">{{ relativeTime(r.createdAt) }}</span>
              </div>
              <div class="prose-star mt-3 text-[13px] leading-[1.8]" v-html="renderMarkdown(r.contentMd)" />
              <div class="mt-4 flex flex-wrap items-center gap-3">
                <button class="chip !py-0.5" @click="replyTo = r.id">
                  <UIcon name="i-lucide-corner-up-left" class="h-3 w-3" /> 回复 #{{ r.floorNo }}
                </button>
                <span class="chip !py-0.5"><UIcon name="i-lucide-heart" class="h-3 w-3" /> {{ r.likeCount }}</span>
                <button v-if="canAccept && !demoMode" class="chip !py-0.5" :class="r.accepted ? 'chip--mint' : 'chip--violet'" @click="accept(r)">
                  {{ r.accepted ? '取消采纳' : '采纳为答案' }}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div class="ink-panel ink-panel--flip mt-8 px-5 py-5">
        <div v-if="replyTo" class="mb-3 flex items-center gap-2 text-[10px] text-[var(--violet)]">
          正在回复 #{{ replies.find(r => r.id === replyTo)?.floorNo }} 楼
          <button class="muted hover:text-[var(--paper)]" @click="replyTo = null">取消</button>
        </div>
        <textarea v-model="replyText" rows="4" placeholder="留下你的回应……支持 Markdown 原文。"
          class="w-full resize-none rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs leading-6 outline-none focus:border-[var(--violet)]/60" />
        <div class="mt-3 flex justify-end">
          <UButton size="sm" :loading="busy" :disabled="!replyText.trim()" @click="sendReply">发送回复</UButton>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.prose-star :deep(h1), .prose-star :deep(h2), .prose-star :deep(h3) {
  font-family: var(--font-display);
  margin: 1.4em 0 .6em;
  color: var(--paper);
}
.prose-star :deep(h2) { font-size: 1.4em; }
.prose-star :deep(h3) { font-size: 1.2em; }
.prose-star :deep(p) { margin: .8em 0; }
.prose-star :deep(strong) { color: var(--amber); font-weight: 600; }
.prose-star :deep(em) { color: var(--violet); }
.prose-star :deep(a) { color: var(--mint); text-decoration: underline; text-underline-offset: 3px; }
.prose-star :deep(code) { background: rgba(155,140,255,.12); padding: .1em .35em; border-radius: 4px; font-size: .9em; }
.prose-star :deep(pre) { background: #0a0913; border: 1px solid var(--hair); border-radius: 10px; padding: 14px; overflow-x: auto; }
.prose-star :deep(blockquote) { border-left: 2px solid var(--violet); padding-left: 14px; color: var(--paper-dim); }
.prose-star :deep(ul) { list-style: disc; padding-left: 1.4em; }
.prose-star :deep(ol) { list-style: decimal; padding-left: 1.4em; }
</style>

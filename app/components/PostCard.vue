<script setup lang="ts">
import type { FeedItem } from '~/types/api'

const props = withDefaults(defineProps<{
  post: FeedItem
  index?: number
  demo?: boolean
}>(), { index: 0, demo: false })

const emit = defineEmits<{
  like: [post: FeedItem]
  comment: [post: FeedItem]
  react: [payload: { post: FeedItem, emoji: string }]
}>()

const emojis = ['✨', '❤️', '🫶', '🌙']
const expanded = ref(false)
const time = computed(() => relativeTime(props.post.createdAt))

function safeMediaUrl(url?: string | null) {
  if (typeof url !== 'string') return '#'
  const value = url.trim()
  if (value.startsWith('/') && !value.startsWith('//')) return value
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString()
    } catch { /* 非法 URL 回退 */ }
  }
  return '#'
}
</script>

<template>
  <article
    class="ink-panel tactile group px-5 py-5 sm:px-6"
    :class="index % 2 === 1 ? 'ink-panel--flip' : ''"
  >
    <div class="flex gap-4">
      <div class="hidden sm:flex flex-col items-center gap-2 pt-0.5">
        <span class="font-mono text-[10px] tracking-widest muted">{{ String(index + 1).padStart(2, '0') }}</span>
        <span class="h-8 w-px bg-gradient-to-b from-[var(--violet)] to-transparent opacity-45" />
      </div>

      <div class="min-w-0 flex-1">
        <header class="flex items-start gap-3">
          <NuxtLink :to="`/u/${post.authorId}`">
            <UserBubble :name="post.authorName" :nickname="post.authorNickname" />
          </NuxtLink>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <NuxtLink :to="`/u/${post.authorId}`" class="text-[13px] font-semibold hover:text-[var(--amber)]">
                {{ post.authorNickname || post.authorName }}
              </NuxtLink>
              <span class="text-[11px] muted">@{{ post.authorName }}</span>
              <span v-if="post.visibility === 1" class="chip !py-0.5 !text-[9px]">仅自己可见</span>
              <span v-if="demo" class="chip chip--amber !py-0.5 !text-[9px]">演示</span>
            </div>
            <div class="mt-0.5 flex items-center gap-2 text-[10px] muted">
              <span>{{ time }}</span>
              <span class="opacity-40">·</span>
              <span class="mono-num">热度 {{ compactNumber(post.score) }}</span>
            </div>
          </div>
          <UIcon name="i-lucide-sparkles" class="h-4 w-4 shrink-0 text-[var(--violet)] opacity-0 transition-opacity group-hover:opacity-70" />
        </header>

        <p
          class="mt-4 whitespace-pre-wrap text-[14px] leading-[1.85] text-[var(--paper)]"
          :class="!expanded && post.content.length > 240 ? 'line-clamp-6' : ''"
        >{{ post.content }}</p>
        <button
          v-if="post.content.length > 240"
          class="mt-1 text-[11px] text-[var(--violet)] hover:underline"
          @click="expanded = !expanded"
        >{{ expanded ? '收起' : '展开全文' }}</button>

        <div v-if="post.media?.length" class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <a
            v-for="m in post.media.slice(0, 6)"
            :key="m.id"
            :href="safeMediaUrl(m.url)"
            target="_blank"
            rel="noopener noreferrer"
            class="relative aspect-square overflow-hidden rounded-lg border hairline bg-[#0f0d1c]"
          >
            <img :src="safeMediaUrl(m.url)" :alt="m.mime" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover opacity-90 transition-transform hover:scale-105" />
          </a>
        </div>

        <footer class="mt-5 flex flex-wrap items-center gap-2 border-t hairline pt-4">
          <button class="chip hover:!border-[var(--hair-strong)] tactile" @click="emit('like', post)">
            <UIcon name="i-lucide-heart" class="h-3.5 w-3.5" :class="post.myReaction ? 'text-[var(--rose)]' : ''" />
            <span class="mono-num">{{ post.likeCount }}</span>
          </button>
          <button class="chip hover:!border-[var(--hair-strong)] tactile" @click="emit('comment', post)">
            <UIcon name="i-lucide-message-circle" class="h-3.5 w-3.5" />
            <span class="mono-num">{{ post.commentCount }}</span>
          </button>
          <div class="mx-1 h-4 w-px bg-[var(--hair)]" />
          <button
            v-for="emoji in emojis"
            :key="emoji"
            class="grid h-7 w-7 place-items-center rounded-full border border-transparent text-sm transition-all hover:border-[var(--hair)] hover:bg-[var(--veil)]"
            :class="post.myReaction === emoji ? 'bg-[var(--veil-strong)] ring-1 ring-[var(--violet)]' : ''"
            :title="`回应 ${emoji}`"
            @click="emit('react', { post, emoji })"
          >{{ emoji }}</button>
          <span v-if="post.reactions && Object.keys(post.reactions).length" class="ml-1 text-[10px] muted mono-num">
            {{ Object.values(post.reactions).reduce((a, b) => a + b, 0) }} 次共鸣
          </span>
        </footer>
      </div>
    </div>
  </article>
</template>

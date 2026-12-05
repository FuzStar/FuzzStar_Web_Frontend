<script setup lang="ts">
import type { TopicSummary } from '~/types/api'

const props = defineProps<{ topic: TopicSummary, index?: number }>()
const time = computed(() => relativeTime(props.topic.lastReplyAt || props.topic.createdAt))
</script>

<template>
  <NuxtLink
    :to="`/forum/topic/${topic.id}`"
    class="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b hairline px-2 py-4 transition-colors hover:bg-[var(--veil)] sm:px-4"
  >
    <span class="font-mono text-[11px] muted mono-num w-7">{{ String(index ?? 0).padStart(2, '0') }}</span>

    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="topic.pinned" class="chip chip--amber !py-0.5 !text-[9px]">置顶</span>
        <span v-if="topic.solved" class="chip chip--mint !py-0.5 !text-[9px]">已解决</span>
        <span v-if="topic.locked" class="chip !py-0.5 !text-[9px]">已锁定</span>
        <h3 class="truncate text-[14px] font-medium transition-colors group-hover:text-[var(--amber)]">
          {{ topic.title }}
        </h3>
      </div>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] muted">
        <span>{{ topic.nickname || topic.username }}</span>
        <span class="opacity-40">·</span>
        <span>{{ time }}更新</span>
        <span v-for="tag in topic.tags.slice(0, 3)" :key="tag" class="text-[var(--violet)]/75">#{{ tag }}</span>
      </div>
    </div>

    <div class="hidden items-center gap-4 text-[10px] muted sm:flex">
      <span class="flex items-center gap-1 mono-num"><UIcon name="i-lucide-message-square" class="h-3.5 w-3.5" />{{ topic.replyCount }}</span>
      <span class="flex items-center gap-1 mono-num"><UIcon name="i-lucide-heart" class="h-3.5 w-3.5" />{{ topic.likeCount }}</span>
      <span class="mono-num">{{ compactNumber(topic.viewCount) }} 浏览</span>
    </div>
  </NuxtLink>
</template>

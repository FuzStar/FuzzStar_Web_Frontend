<script setup lang="ts">
defineProps<{ message?: string }>()
</script>

<template>
  <div class="ink-panel px-6 py-12 text-center">
    <div class="display text-xl text-[var(--paper)]">信号中断</div>
    <p class="mt-2 text-xs muted">{{ message || '加载失败，请稍后重试。' }}</p>
  </div>
</template>

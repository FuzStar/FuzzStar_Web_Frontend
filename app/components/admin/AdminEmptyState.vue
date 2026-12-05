<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
}>(), { icon: 'i-lucide-inbox' })
</script>

<template>
  <div class="admin-empty">
    <UIcon :name="icon" class="h-6 w-6 opacity-60" />
    <div class="mt-3 text-[13px] font-medium text-[var(--paper)]">{{ title }}</div>
    <p v-if="description" class="mt-1.5 text-[10px] leading-5 muted">{{ description }}</p>
    <div class="mt-4"><slot /></div>
  </div>
</template>

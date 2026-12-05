<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
}>()
</script>

<template>
  <header class="mb-7 flex flex-wrap items-end justify-between gap-5">
    <div class="min-w-0">
      <div class="eyebrow">{{ eyebrow }}</div>
      <h1 class="mt-2.5 text-[26px] font-semibold tracking-[-0.03em] text-[var(--paper)] sm:text-[30px]">{{ title }}</h1>
      <p v-if="description" class="mt-2 text-[12px] leading-6 muted">{{ description }}</p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>

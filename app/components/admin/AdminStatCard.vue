<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  value: number | string
  hint: string
  icon: string
  tone?: 'violet' | 'amber' | 'mint' | 'rose'
  to?: string
}>(), { tone: 'violet' })

const toneClass: Record<string, string> = {
  violet: 'text-[var(--violet)] border-[var(--violet)]/25 bg-[var(--violet)]/8',
  amber: 'text-[var(--amber)] border-[var(--amber)]/25 bg-[var(--amber)]/8',
  mint: 'text-[var(--mint)] border-[var(--mint)]/25 bg-[var(--mint)]/8',
  rose: 'text-[var(--rose)] border-[var(--rose)]/25 bg-[var(--rose)]/8'
}
</script>

<template>
  <component :is="to ? 'NuxtLink' : 'div'" :to="to" class="admin-stat" :class="to ? 'tactile' : ''">
    <div class="flex items-start justify-between gap-3">
      <span class="text-[11px] font-medium tracking-[.08em] muted">{{ label }}</span>
      <span class="flex h-8 w-8 items-center justify-center rounded-lg border" :class="toneClass[tone]">
        <UIcon :name="icon" class="h-4 w-4" />
      </span>
    </div>
    <div class="mono-num mt-5 text-[30px] font-semibold leading-none text-[var(--paper)]">{{ value }}</div>
    <div class="mt-3 text-[10px] muted">{{ hint }}</div>
  </component>
</template>

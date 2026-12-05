<script setup lang="ts">
const props = withDefaults(defineProps<{
  name?: string
  nickname?: string
  size?: 'sm' | 'md' | 'lg'
}>(), { name: '??', size: 'md' })

const palette = ['#ffb86b', '#9b8cff', '#62e6c6', '#ff7b9c', '#8ec5ff']
const seed = computed(() => [...(props.name || '?')].reduce((a, c) => a + c.charCodeAt(0), 0))
const color = computed(() => palette[seed.value % palette.length]!)
const initials = computed(() => (props.nickname || props.name || '?').slice(0, 1).toUpperCase())
const sizeClass = computed(() => ({
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-14 w-14 text-lg'
}[props.size]))
</script>

<template>
  <span
    class="inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide"
    :class="sizeClass"
    :style="{
      color,
      background: `color-mix(in srgb, ${color} 13%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`
    }"
  >{{ initials }}</span>
</template>

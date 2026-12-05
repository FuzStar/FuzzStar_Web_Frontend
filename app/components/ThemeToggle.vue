<script setup lang="ts">
/**
 * 昼夜主题切换：星夜（深空靛蓝）↔ 晨绒（暖米白）。
 * 依托 Nuxt UI 内置 color-mode，html 上挂 dark/light 类驱动双套 CSS 变量。
 */
const colorMode = useColorMode()

const isDark = computed(() => colorMode.value !== 'light')

function toggle() {
  const next = isDark.value ? 'light' : 'dark'
  // 切换瞬间禁用过渡，避免颜色类属性停留在中间态
  document.documentElement.classList.add('theme-switching')
  colorMode.preference = next
  window.setTimeout(() => document.documentElement.classList.remove('theme-switching'), 400)
}
</script>

<template>
  <button
    class="admin-icon-btn"
    :aria-label="isDark ? '切换到晨绒主题' : '切换到星夜主题'"
    :title="isDark ? '切换到晨绒（亮色）' : '切换到星夜（暗色）'"
    @click="toggle"
  >
    <UIcon :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon-star'" class="h-4 w-4" />
  </button>
</template>

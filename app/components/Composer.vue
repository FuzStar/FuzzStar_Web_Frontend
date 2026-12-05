<script setup lang="ts">
const auth = useAuthStore()
const toast = useToast()
const text = ref('')
const visibility = ref(0)
const busy = ref(false)
const emit = defineEmits<{ created: [] }>()

const max = 2000

async function publish() {
  const content = text.value.trim()
  if (!content) return
  if (!auth.isLogged) {
    toast.add({ title: '先登录再发声', description: '星绒社区需要确认你的身份', color: 'warning' })
    return
  }
  busy.value = true
  try {
    const { post } = useApi()
    await post('/api/posts', { content, visibility: visibility.value, mediaIds: [] })
    text.value = ''
    emit('created')
    toast.add({ title: '已发布到社区', color: 'success' })
  } catch (error) {
    toast.add({ title: '发布失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="ink-panel ink-panel--notch px-5 py-5 sm:px-6">
    <div class="flex items-center gap-3">
      <UserBubble :name="auth.me?.username || 'guest'" :nickname="auth.me?.nickname" size="sm" />
      <span class="text-xs muted">{{ auth.isLogged ? `以 ${auth.displayName} 的身份发布` : '登录后即可发布内容' }}</span>
      <span class="flex-1" />
      <span class="font-mono text-[10px] muted mono-num">{{ text.length }}/{{ max }}</span>
    </div>

    <textarea
      v-model="text"
      :maxlength="max"
      rows="3"
      placeholder="此刻看见了什么？写下来，让同频的人听见……"
      class="mt-4 w-full resize-none rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-[13px] leading-relaxed outline-none transition-colors focus:border-[var(--violet)]/60"
    />

    <div class="mt-3 flex flex-wrap items-center gap-3">
      <select
        v-model.number="visibility"
        class="rounded-full border hairline bg-[var(--field)] px-3 py-1.5 text-[11px] outline-none"
      >
        <option :value="0">公开可见</option>
        <option :value="1">仅自己可见</option>
      </select>
      <span class="text-[10px] muted">支持 @用户名 · 文字会原样保存</span>
      <span class="flex-1" />
      <UButton size="sm" :loading="busy" :disabled="!text.trim()" @click="publish">
        发出信号 <UIcon name="i-lucide-arrow-up-right" class="h-3.5 w-3.5" />
      </UButton>
    </div>
  </section>
</template>

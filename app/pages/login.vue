<script setup lang="ts">
const route = useRoute()
const auth = useAuthStore()
const router = useRouter()
const toast = useToast()
const mode = ref<'login' | 'register'>(route.query.mode === 'register' ? 'register' : 'login')
const form = reactive({
  account: '', password: '', nickname: '', email: '', emailCode: ''
})
const busy = ref(false)
const codeSent = ref(false)
const countdown = ref(0)

async function submit() {
  busy.value = true
  try {
    if (mode.value === 'login') {
      await auth.login(form.account.trim(), form.password)
      toast.add({ title: `欢迎回来，${auth.displayName}`, color: 'success' })
    } else {
      if (!form.email.trim() || !form.emailCode.trim()) {
        toast.add({ title: '请填写邮箱与验证码', color: 'warning' })
        return
      }
      await auth.register({
        username: form.account.trim(),
        password: form.password,
        nickname: form.nickname.trim() || undefined,
        email: form.email.trim(),
        emailCode: form.emailCode.trim()
      })
      toast.add({ title: '星图已点亮，欢迎加入', color: 'success' })
    }
    const rawRedirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    const redirect =
      rawRedirect.startsWith('/') &&
      !rawRedirect.startsWith('//') &&
      rawRedirect.length <= 512 &&
      !/[\u0000-\u001f\u007f\\]/.test(rawRedirect)
        ? rawRedirect
        : '/'
    await router.push(redirect)
  } catch (error) {
    toast.add({ title: mode.value === 'login' ? '登录失败' : '注册失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function sendCode() {
  if (!form.email.trim()) {
    toast.add({ title: '请先填写邮箱', color: 'warning' })
    return
  }
  try {
    await $fetch('/auth/code/email', {
      method: 'POST',
      body: { email: form.email.trim(), scene: 'REGISTER' }
    })
    codeSent.value = true
    countdown.value = 60
    const timer = window.setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) window.clearInterval(timer)
    }, 1000)
    toast.add({ title: '验证码已发送', color: 'success' })
  } catch (error) {
    toast.add({ title: '发送失败', description: (error as Error).message, color: 'error' })
  }
}

onMounted(() => auth.hydrate())
</script>

<template>
  <div class="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
    <div class="hidden lg:block">
      <div class="eyebrow">GATEWAY / 社区入口</div>
      <h1 class="display mt-4 text-[clamp(2.8rem,5vw,4.6rem)] leading-[1.05]">
        确认身份，<br>然后<span class="display-italic">发光</span>。
      </h1>
      <p class="mt-6 max-w-sm text-xs leading-7 muted">
        账号是你在星绒社区的坐标。登录后可以发布动态、参与讨论、管理自己的兽设档案。
      </p>
      <div class="mt-10 h-px w-40 bg-gradient-to-r from-[var(--violet)] to-transparent" />
      <div class="mt-6 font-mono text-[10px] tracking-[.3em] muted">AUTH · RS256 · OIDC READY</div>
    </div>

    <div class="ink-panel px-6 py-8 sm:px-10 sm:py-10">
      <div class="flex gap-6 border-b hairline">
        <button
          v-for="m in [{ k: 'login', label: '登录' }, { k: 'register', label: '注册' }]"
          :key="m.k"
          class="relative pb-3 text-sm transition-colors"
          :class="mode === m.k ? 'text-[var(--paper)]' : 'muted'"
          @click="mode = m.k as 'login' | 'register'"
        >
          {{ m.label }}
          <span v-if="mode === m.k" class="absolute inset-x-0 -bottom-px h-px bg-[var(--amber)]" />
        </button>
      </div>

      <form class="mt-8 space-y-5" @submit.prevent="submit">
        <div>
          <label class="mb-2 block text-[11px] muted">{{ mode === 'login' ? '用户名 / 邮箱 / 手机号' : '用户名' }}</label>
          <input v-model="form.account" required autocomplete="username" placeholder="你的社区坐标"
            class="w-full rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs outline-none focus:border-[var(--violet)]/60">
        </div>

        <div>
          <label class="mb-2 block text-[11px] muted">密码{{ mode === 'register' ? '（至少 8 位）' : '' }}</label>
          <input v-model="form.password" type="password" required :minlength="mode === 'register' ? 8 : undefined"
            autocomplete="current-password" placeholder="••••••••"
            class="w-full rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs outline-none focus:border-[var(--violet)]/60">
        </div>

        <template v-if="mode === 'register'">
          <div>
            <label class="mb-2 block text-[11px] muted">昵称</label>
            <input v-model="form.nickname" placeholder="想被怎样称呼？" class="w-full rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs outline-none focus:border-[var(--violet)]/60">
          </div>
          <div>
            <label class="mb-2 block text-[11px] muted">邮箱</label>
            <div class="flex gap-2">
              <input v-model="form.email" type="email" placeholder="name@example.com" class="min-w-0 flex-1 rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs outline-none focus:border-[var(--violet)]/60">
              <UButton variant="outline" color="primary" :disabled="countdown > 0" @click="sendCode">
                {{ countdown > 0 ? `${countdown}s` : '验证码' }}
              </UButton>
            </div>
          </div>
          <div>
            <label class="mb-2 block text-[11px] muted">邮箱验证码</label>
            <input v-model="form.emailCode" placeholder="6 位数字" class="w-full rounded-xl border hairline bg-[var(--field)] px-4 py-3 text-xs tracking-widest outline-none focus:border-[var(--violet)]/60">
          </div>
          <p v-if="codeSent" class="text-[10px] text-[var(--mint)]">验证码已送达，请查收邮箱。</p>
        </template>

        <UButton type="submit" size="lg" block :loading="busy">
          {{ mode === 'login' ? '进入社区' : '创建坐标' }}
          <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
        </UButton>
      </form>

      <p class="mt-6 text-center text-[10px] leading-5 muted">
        登录即表示你同意社区公约。你的账号状态受风控体系保护，封禁与禁言可申诉。
      </p>
    </div>
  </div>
</template>

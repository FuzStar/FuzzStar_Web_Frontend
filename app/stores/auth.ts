import { defineStore } from 'pinia'
import type { AuthTokens, Me, ApiResult } from '~/types/api'

const KEY = 'fuzzstar.auth.v1'

interface Saved { accessToken: string, refreshToken: string }

function unwrap<T>(res: ApiResult<T>): T {
  if (res.code !== 0) throw new Error(res.message || '请求失败')
  return res.data
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: '' as string,
    refreshToken: '' as string,
    me: null as Me | null,
    hydrated: false as boolean,
    pending: null as Promise<boolean> | null
  }),

  getters: {
    isLogged: state => Boolean(state.accessToken),
    displayName: state => state.me?.nickname || state.me?.username || '访客',
    userId: state => state.me?.id ?? 0
  },

  actions: {
    hydrate() {
      if (this.hydrated) return
      this.hydrated = true
      if (!import.meta.client) return
      try {
        const raw = localStorage.getItem(KEY)
        if (raw) {
          const saved = JSON.parse(raw) as Saved
          this.accessToken = saved.accessToken || ''
          this.refreshToken = saved.refreshToken || ''
        }
      } catch { /* 忽略损坏的本地会话 */ }
    },

    save() {
      if (!import.meta.client) return
      if (this.accessToken && this.refreshToken) {
        localStorage.setItem(KEY, JSON.stringify({
          accessToken: this.accessToken,
          refreshToken: this.refreshToken
        }))
      } else {
        localStorage.removeItem(KEY)
      }
    },

    setTokens(tokens: AuthTokens) {
      this.accessToken = tokens.accessToken
      this.refreshToken = tokens.refreshToken
      this.save()
    },

    async login(account: string, password: string) {
      const res = await $fetch<ApiResult<AuthTokens>>('/auth/login', {
        method: 'POST',
        body: { account, password }
      })
      this.setTokens(unwrap(res))
      await this.fetchMe()
      return this.me
    },

    async register(payload: { username: string, password: string, nickname?: string, email?: string, phone?: string, emailCode?: string, smsCode?: string }) {
      const res = await $fetch<ApiResult<AuthTokens>>('/auth/register', {
        method: 'POST',
        body: payload
      })
      this.setTokens(unwrap(res))
      await this.fetchMe()
      return this.me
    },

    async refresh(): Promise<boolean> {
      if (!this.refreshToken) return false
      if (this.pending) return this.pending
      this.pending = (async () => {
        try {
          const res = await $fetch<ApiResult<AuthTokens>>('/auth/token/refresh', {
            method: 'POST',
            body: { refreshToken: this.refreshToken }
          })
          this.setTokens(unwrap(res))
          return true
        } catch {
          this.clear()
          return false
        } finally {
          this.pending = null
        }
      })()
      return this.pending
    },

    async fetchMe() {
      if (!this.accessToken) return null
      try {
        const res = await $fetch<ApiResult<Me>>('/api/me', {
          headers: { Authorization: `Bearer ${this.accessToken}` }
        })
        this.me = unwrap(res)
      } catch {
        this.me = null
      }
      return this.me
    },

    async logout() {
      if (this.refreshToken) {
        try {
          await $fetch('/auth/logout', {
            method: 'POST',
            body: { refreshToken: this.refreshToken }
          })
        } catch { /* 服务端可能已清理 */ }
      }
      this.clear()
    },

    clear() {
      this.accessToken = ''
      this.refreshToken = ''
      this.me = null
      this.save()
    }
  }
})

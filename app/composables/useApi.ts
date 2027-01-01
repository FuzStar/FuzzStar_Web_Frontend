import type { ApiResult } from '~/types/api'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | boolean | undefined>
  auth?: boolean
  retry?: boolean
}

/** 统一请求层：附带令牌、拆 ApiResult、401 自动轮换刷新令牌 */
export function useApi() {
  const auth = useAuthStore()

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    // 只允许站内相对路径，避免把 Bearer 令牌误带往外部地址
    if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
      throw new Error('非法请求路径')
    }
    const headers: Record<string, string> = {}
    if ((options.auth ?? true) && auth.accessToken) {
      headers.Authorization = `Bearer ${auth.accessToken}`
    }

    try {
      const res = await $fetch<ApiResult<T>>(path, {
        method: options.method || 'GET',
        body: options.body as Record<string, unknown> | undefined,
        query: options.query as Record<string, string | number | boolean> | undefined,
        headers
      })
      if (res && typeof res === 'object' && 'code' in res) {
        if (res.code !== 0) throw new Error(res.message || '请求失败')
        return res.data
      }
      return res as T
    } catch (error: unknown) {
      const err = error as { response?: { status?: number, _data?: ApiResult<unknown> }, message?: string }
      if (err.response?.status === 401 && !options.retry && auth.refreshToken) {
        const ok = await auth.refresh()
        if (ok) return request<T>(path, { ...options, retry: true })
      }
      const message = err.response?._data?.message || err.message || '网络异常'
      throw new Error(message)
    }
  }

  return {
    request,
    get: <T>(path: string, query?: RequestOptions['query']) => request<T>(path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
    put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
    del: <T>(path: string) => request<T>(path, { method: 'DELETE' })
  }
}

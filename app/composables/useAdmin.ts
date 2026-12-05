import type { AdminConsole } from '~/types/api'

/** 与后端 Permissions 常量一一对应，供导航与页面按钮做权限感知 */
export const P = {
  sectionManage: 'forum:section:manage',
  topicPin: 'forum:topic:pin',
  topicLock: 'forum:topic:lock',
  contentDelete: 'moderation:content:delete',
  contentManage: 'moderation:content:manage',
  reportHandle: 'moderation:report:handle',
  appealHandle: 'moderation:appeal:handle',
  userBan: 'moderation:user:ban',
  userMute: 'moderation:user:mute',
  roleAssign: 'role:assign',
  clientManage: 'client:manage'
} as const

/** 管理台统一请求与权限状态：所有页面共用一份 console 快照 */
export function useAdmin() {
  const auth = useAuthStore()
  const consoleData = useState<AdminConsole | null>('fuzzstar-admin-console', () => null)
  const loading = useState<boolean>('fuzzstar-admin-console-loading', () => false)
  const error = useState<string>('fuzzstar-admin-console-error', () => '')

  async function call<T>(path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
    const { request } = useApi()
    return request<T>(path, { method, body })
  }

  async function loadConsole(force = false): Promise<AdminConsole | null> {
    if (!auth.isLogged) return null
    if (consoleData.value && !force) return consoleData.value
    loading.value = true
    error.value = ''
    try {
      consoleData.value = await call<AdminConsole>('/api/admin/console')
      return consoleData.value
    } catch (e) {
      error.value = (e as Error).message || '管理台数据加载失败'
      return null
    } finally {
      loading.value = false
    }
  }

  function can(permission: string): boolean {
    if (!auth.isLogged) return false
    return consoleData.value?.permissions.includes(permission) ?? false
  }

  function canAny(permissions: string[]): boolean {
    return permissions.some(can)
  }

  function clear() {
    consoleData.value = null
    error.value = ''
  }

  return {
    consoleData,
    loading,
    error,
    call,
    loadConsole,
    can,
    canAny,
    clear
  }
}

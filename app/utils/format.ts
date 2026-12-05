/** 相对时间：星野里只说「刚刚 / 几分钟前」，精确时间放 title */
export function relativeTime(value?: string | null): string {
  if (!value) return '—'
  const t = new Date(value.replace(' ', 'T')).getTime()
  if (Number.isNaN(t)) return value
  const diff = Date.now() - t
  if (diff < 0) return '刚刚'
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时前`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} 天前`
  return new Date(t).toLocaleDateString('zh-CN')
}

export function compactNumber(n?: number): string {
  const v = Number(n ?? 0)
  if (v < 1000) return String(v)
  if (v < 10000) return `${(v / 1000).toFixed(1)}k`
  return `${(v / 10000).toFixed(1)}万`
}

export function roleLabel(role: string): string {
  if (role === 'admin') return '管理员'
  if (role.startsWith('moderator')) return '版主'
  return role
}

export function riskStatus(status: number): { label: string, tone: 'mint' | 'rose' | 'amber' } {
  if (status === 1) return { label: '已封禁', tone: 'rose' }
  return { label: '正常', tone: 'mint' }
}

const permissionLabels: Record<string, string> = {
  'forum:section:manage': '版区管理',
  'forum:topic:pin': '主题置顶',
  'forum:topic:lock': '主题锁定',
  'moderation:content:delete': '内容删除',
  'moderation:content:manage': '内容编辑',
  'moderation:report:handle': '举报处置',
  'moderation:appeal:handle': '申诉处置',
  'moderation:user:ban': '账号封禁',
  'moderation:user:mute': '用户禁言',
  'role:assign': '角色授权',
  'client:manage': '开放平台'
}

export function permissionLabel(code: string): string {
  return permissionLabels[code] || code
}

export const targetTypeLabels: Record<number, string> = {
  1: '动态',
  2: '评论',
  3: '用户',
  4: '主题',
  5: '回复'
}

export function reportStatus(status: number): { label: string, tone: 'mint' | 'rose' | 'amber' } {
  if (status === 1) return { label: '已成立', tone: 'rose' }
  if (status === 2) return { label: '已驳回', tone: 'amber' }
  return { label: '待处理', tone: 'mint' }
}

export function appealStatus(status: number): { label: string, tone: 'mint' | 'rose' | 'amber' } {
  if (status === 1) return { label: '已通过', tone: 'mint' }
  if (status === 2) return { label: '已驳回', tone: 'rose' }
  return { label: '待处理', tone: 'amber' }
}

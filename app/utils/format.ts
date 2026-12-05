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

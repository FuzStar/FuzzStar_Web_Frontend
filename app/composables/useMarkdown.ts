import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: false,       // 原文里不允许原始 HTML，避免 XSS
  linkify: true,
  breaks: true,
  typographer: true
})

// 自定义协议白名单：只允许 http(s)、mailto、站内路径与锚点
md.validateLink = (url) => {
  const value = String(url || '').trim()
  if (!value) return false
  if (value.startsWith('#') || (value.startsWith('/') && !value.startsWith('//'))) return true
  if (/^mailto:/i.test(value)) return true
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value)
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
      return false
    }
  }
  // 相对路径（不包含协议头）才放行
  return !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//')
}

const defaultLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, idx, options) => md.renderer.renderToken(tokens, idx, options))
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = String(tokens[idx].attrGet('href') ?? '')
  if (/^https?:\/\//i.test(href)) {
    tokens[idx].attrSet('target', '_blank')
    tokens[idx].attrSet('rel', 'noopener noreferrer nofollow ugc')
  }
  return defaultLinkOpen(tokens, idx, options, env, self)
}

const defaultImage =
  md.renderer.rules.image ||
  ((tokens, idx, options) => md.renderer.renderToken(tokens, idx, options))
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet('loading', 'lazy')
  tokens[idx].attrSet('referrerpolicy', 'no-referrer')
  return defaultImage(tokens, idx, options, env, self)
}

/** 后端保存 Markdown 原文，前端负责渲染 */
export function renderMarkdown(source?: string | null): string {
  return md.render(source || '')
}

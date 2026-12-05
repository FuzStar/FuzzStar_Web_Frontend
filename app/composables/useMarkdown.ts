import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: false,       // 原文里不允许原始 HTML，避免 XSS
  linkify: true,
  breaks: true,
  typographer: true
})

/** 后端保存 Markdown 原文，前端负责渲染 */
export function renderMarkdown(source?: string | null): string {
  return md.render(source || '')
}

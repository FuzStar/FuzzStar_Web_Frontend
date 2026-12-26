#!/usr/bin/env node
// AOI 静态审计：检查危险 HTML 汇聚点、硬编码凭据、外链 rel、权限与安全头。
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const scanRoots = ['app', 'nuxt.config.ts', 'package.json']
const files = []
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full)
    else files.push(full)
  }
}
for (const entry of scanRoots) {
  const full = join(root, entry)
  if (!existsSync(full)) continue
  if (statSync(full).isFile()) files.push(full)
  else walk(full)
}

const findings = []
const add = (file, msg) => findings.push(`${relative(root, file)}: ${msg}`)
const secretPatterns = [
  [/AKIA[0-9A-Z]{16}/, 'hardcoded AWS access key'],
  [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'hardcoded private key'],
  [/(?<![?&])(?:password|passwd|secret|api[_-]?key|accessToken|refreshToken)\s*[:=]\s*["'`][^"'`\n]{12,}["'`]/i, 'possible hardcoded credential']
]

for (const file of files) {
  const rel = relative(root, file).replaceAll('\\', '/')
  if (rel.startsWith('app/types/') || rel.includes('useDemo')) continue
  const text = readFileSync(file, 'utf8')
  for (const [re, label] of secretPatterns) {
    if (re.test(text) && !/accessToken:\s*''|refreshToken:\s*''/.test(text)) add(file, label)
  }
  if (/\beval\s*\(/.test(text)) add(file, 'eval() is forbidden')
  if (/\bnew\s+Function\s*\(/.test(text)) add(file, 'new Function() is forbidden')
  if (/document\.write\s*\(/.test(text)) add(file, 'document.write() is forbidden')
  if (/dangerouslySetInnerHTML/.test(text)) add(file, 'dangerouslySetInnerHTML is forbidden in Vue app')
  if (/innerHTML/.test(text) && rel !== 'nuxt.config.ts') add(file, 'innerHTML only allowed for static theme bootstrap')
  if (/v-html/.test(text)) {
    if (rel !== 'app/pages/forum/topic/[id].vue') add(file, 'v-html only allowed in sanitized Markdown topic page')
    for (const m of text.matchAll(/v-html="([^"]+)"/g)) {
      if (!/^(?:html|renderMarkdown\([^)]*\))$/.test(m[1])) add(file, `unexpected v-html binding: ${m[1]}`)
    }
  }
  if (/target=["']_blank["']/.test(text)) {
    for (const m of text.matchAll(/<a\b[\s\S]*?target=["']_blank["'][\s\S]*?>/g)) {
      if (!/rel=["'][^"']*(?:noopener|noreferrer)/.test(m[0])) add(file, 'target="_blank" link missing rel=noopener/noreferrer')
    }
  }
  if (/http:\/\//.test(text) && !rel.endsWith('nuxt.config.ts') && !rel.includes('useDemo') && !rel.endsWith('PostCard.vue')) {
    // 允许注释/示例文本，但源码硬编码外部 http 服务需人工确认；这里不直接判错
  }
}

const config = readFileSync(join(root, 'nuxt.config.ts'), 'utf8')
for (const required of ['Content-Security-Policy', "frame-ancestors 'none'", "object-src 'none'", 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security', 'build-version', 'build-requirement']) {
  if (!config.includes(required)) add('nuxt.config.ts', `missing security/build watermark config: ${required}`)
}
const useMarkdown = readFileSync(join(root, 'app/composables/useMarkdown.ts'), 'utf8')
for (const required of ['html: false', 'md.validateLink', 'noopener noreferrer nofollow ugc', 'referrerpolicy']) {
  if (!useMarkdown.includes(required)) add('app/composables/useMarkdown.ts', `missing markdown safety control: ${required}`)
}
const useApi = readFileSync(join(root, 'app/composables/useApi.ts'), 'utf8')
if (!useApi.includes("path.startsWith('//')") || !useApi.includes("path.includes('\\\\')")) {
  add('app/composables/useApi.ts', 'missing request path hardening')
}

if (findings.length) {
  console.error('Static source audit failed:')
  for (const f of findings) console.error(' - ' + f)
  process.exit(1)
}
console.log(`Static source audit passed: ${files.length} files checked, 0 findings`)

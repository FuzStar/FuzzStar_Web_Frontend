#!/usr/bin/env node
// 二次测试：全量安全边界回归（越权、XSS、开放重定向、演示回退、权限与请求路径）。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const failures = []
const check = (cond, msg) => { if (!cond) failures.push(msg) }
const read = (rel) => readFileSync(join(root, rel), 'utf8')

const topic = read('app/pages/forum/topic/[id].vue')
check(/const canAccept = computed\(\(\) => auth\.isLogged && auth\.userId > 0 && topic\.value\?\.authorId === auth\.userId\)/.test(topic), 'topic canAccept must be restricted to topic author')
check(!/canAccept = computed\([^\n]*\|\|\s*auth\.isLogged/.test(topic), 'topic canAccept still contains universal logged-in fallback')
check(topic.includes('if (!canAccept.value || demoMode.value) return'), 'accept() missing client-side authorization guard')
check(topic.includes('if (!auth.isLogged || demoMode.value) return'), 'bookmark action missing demo guard')

const pagesDir = join(root, 'app/pages')
const pages = []
;(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full)
    else if (name.endsWith('.vue')) pages.push(full)
  }
})(pagesDir)
for (const file of pages) {
  const text = readFileSync(file, 'utf8')
  const rel = relative(root, file)
  if (text.includes('demoMode.value = true')) {
    check(text.includes('demoFallbackEnabled'), `${rel}: demo fallback must be gated by demoFallbackEnabled()`)
  }
  check(!/catch\s*\{\s*(?:[^{}]|\{[^{}]*\})*demoMode\.value\s*=\s*true/.test(text), `${rel}: catch block directly sets demoMode without explicit demo switch`)
  check(!/v-html=/.test(text) || rel === 'app/pages/forum/topic/[id].vue', `${rel}: v-html not allowed outside sanitized topic page`)
  check(!/localStorage\.setItem\([^)]*(?:password|secret)/i.test(text), `${rel}: storing credential in localStorage`)
}

const md = read('app/composables/useMarkdown.ts')
for (const [needle, label] of [
  ['html: false', 'html disabled'], ['md.validateLink', 'link protocol allowlist'],
  ['noopener noreferrer nofollow ugc', 'external rel hardening'],
  ['target', 'external target handling'],
  ['referrerpolicy', 'image referrer policy']
]) check(md.includes(needle), `useMarkdown missing ${label}`)

const api = read('app/composables/useApi.ts')
check(api.includes("if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\\\'))"), 'useApi path validation changed')
check(api.includes('if (res.code !== 0) throw'), 'useApi must unwrap non-zero API codes')

const login = read('app/pages/login.vue')
for (const needle of ["rawRedirect.startsWith('/')", "!rawRedirect.startsWith('//')", 'rawRedirect.length <= 512', '\\\\]']) {
  check(login.includes(needle), `login redirect validation missing: ${needle}`)
}

const card = read('app/components/PostCard.vue')
check(card.includes("value.startsWith('/') && !value.startsWith('//')"), 'safeMediaUrl must reject protocol-relative URLs')
check(card.includes('/^https?:\\/\\//i.test(value)'), 'safeMediaUrl must restrict schemes to http(s)')
check(card.includes("new URL(value)"), 'safeMediaUrl must parse URLs')
check(/rel="noopener noreferrer"/.test(card), 'media external link missing rel')

const admin = read('app/composables/useAdmin.ts')
check(admin.includes('if (!auth.isLogged) return false'), 'admin permission check must require login')
check(admin.includes('permissions.includes(permission)'), 'admin permission check must match granted permissions')
const adminLayout = read('app/layouts/admin.vue')
check(adminLayout.includes("await router.replace(`/login?redirect="), 'admin layout must redirect unauthenticated users')
check(adminLayout.includes('denied.value = !data'), 'admin layout must block unauthorized console data')

const nuxt = read('nuxt.config.ts')
for (const required of ['Content-Security-Policy', "frame-ancestors 'none'", "object-src 'none'", 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security', 'build-requirement']) {
  check(nuxt.includes(required), `nuxt.config missing ${required}`)
}

const files = ['app/pages/forum/topic/[id].vue', 'app/pages/post/[id].vue', 'app/pages/index.vue', 'app/pages/explore.vue', 'app/pages/forum/index.vue', 'app/pages/notifications.vue', 'app/pages/u/[id].vue']
for (const rel of files) {
  const text = read(rel)
  if (/demoFallbackEnabled/.test(text)) {
    check(/if \(demoFallbackEnabled\(\)\)/.test(text), `${rel}: demo fallback branch not guarded by explicit flag`)
  }
}

if (failures.length) {
  console.error('Regression test failed:')
  for (const f of failures) console.error(' - ' + f)
  process.exit(1)
}
console.log(`Regression test passed: ${pages.length} pages checked, authorization, XSS, redirect, localStorage and response-header boundaries verified`)

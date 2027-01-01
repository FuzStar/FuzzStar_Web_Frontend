#!/usr/bin/env node
// 半成品冒烟：检查 .output 产物并启动真实 Nuxt 服务，验证页面、安全头与构建水印。
import { existsSync, readFileSync, statSync } from 'node:fs'
import { readFileSync as readPkg } from 'node:fs'
import { join, resolve } from 'node:path'
import { startBuiltServer } from './server-helper.mjs'

const root = resolve(import.meta.dirname, '..')
const failures = []
const check = (cond, msg) => { if (!cond) failures.push(msg) }

const output = join(root, '.output/server/index.mjs')
check(existsSync(output) && statSync(output).size > 0, 'missing .output/server/index.mjs (run npm run build first)')
const pkg = JSON.parse(readPkg(join(root, 'package.json'), 'utf8'))
check(Boolean(pkg.version), 'package.json version missing')
const config = readFileSync(join(root, 'nuxt.config.ts'), 'utf8')
check(config.includes("'X-Frame-Options': 'DENY'"), 'nuxt.config missing X-Frame-Options')
check(config.includes("frame-ancestors 'none'"), 'nuxt.config CSP missing frame-ancestors')
check(config.includes('build-requirement'), 'nuxt.config missing build-requirement meta')
if (failures.length) {
  console.error('Smoke test precheck failed:')
  for (const f of failures) console.error(' - ' + f)
  process.exit(1)
}

const server = await startBuiltServer()
try {
  const routes = ['/', '/login', '/register', '/explore', '/forum']
  for (const route of routes) {
    const res = await fetch(server.baseUrl + route, { signal: AbortSignal.timeout(10000) })
    check(res.status === 200, `${route}: expected 200, got ${res.status}`)
    const type = res.headers.get('content-type') || ''
    check(type.includes('text/html'), `${route}: expected text/html, got ${type}`)
    const html = await res.text()
    check(html.includes('data-build="'), `${route}: missing data-build attribute on html`)
    check(/<meta name="build-version" content="[^"]+"/.test(html), `${route}: missing build-version meta`)
    check(html.includes('build-requirement'), `${route}: missing build-requirement meta`)
    check(html.includes('星绒社区'), `${route}: missing app title`)
  }
  const res = await fetch(`${server.baseUrl}/login`, { signal: AbortSignal.timeout(10000) })
  const headers = res.headers
  check(headers.get('x-content-type-options') === 'nosniff', 'missing X-Content-Type-Options: nosniff')
  check(headers.get('x-frame-options') === 'DENY', 'missing X-Frame-Options: DENY')
  check((headers.get('referrer-policy') || '').includes('strict-origin-when-cross-origin'), 'missing Referrer-Policy')
  check((headers.get('permissions-policy') || '').includes('camera=()'), 'missing Permissions-Policy')
  check((headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"), 'missing CSP frame-ancestors')
  check((headers.get('strict-transport-security') || '').includes('max-age=31536000'), 'missing HSTS')
} catch (error) {
  failures.push(`runtime smoke error: ${error.message}\n${server.logs()}`)
} finally {
  await server.stop()
}

if (failures.length) {
  console.error('Smoke test failed:')
  for (const f of failures) console.error(' - ' + f)
  process.exit(1)
}
console.log(`Smoke test passed: Nuxt build output and ${5} routes + security headers + build watermark verified`)

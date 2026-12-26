#!/usr/bin/env node
// 老化测试：对构建后的 Nuxt SSR 服务并发压测，检查错误率与进程内存增长。
import { readFileSync } from 'node:fs'
import { startBuiltServer } from './server-helper.mjs'

const durationMs = Math.max(1000, Number(process.env.SOAK_MS || 8000))
const concurrency = Math.max(1, Math.min(32, Number(process.env.SOAK_CONCURRENCY || 8)))
const routes = ['/', '/login', '/register', '/explore', '/forum']
const server = await startBuiltServer()
const rssOf = (pid) => {
  try {
    const status = readFileSync(`/proc/${pid}/status`, 'utf8')
    const kb = Number((status.match(/^VmRSS:\s+(\d+)\s+kB/m) || [])[1] || 0)
    return kb * 1024
  } catch { return 0 }
}
// 预热：先让 SSR 完成首次渲染和 JIT 堆扩容，再记录基线，避免把启动期内存增长误判为泄漏
await Promise.all(Array.from({ length: concurrency }, async (_, i) => {
  for (let j = 0; j < 12; j++) {
    try {
      const res = await fetch(server.baseUrl + routes[(i + j) % routes.length], { signal: AbortSignal.timeout(5000) })
      await res.arrayBuffer()
    } catch { /* warmup errors will surface in soak phase */ }
  }
}))
const rssStart = rssOf(server.pid)
let requests = 0
let errors = 0
const started = Date.now()
const deadline = started + durationMs

async function worker(id) {
  let i = id
  while (Date.now() < deadline) {
    const route = routes[i++ % routes.length]
    try {
      const res = await fetch(server.baseUrl + route, { signal: AbortSignal.timeout(5000) })
      await res.arrayBuffer()
      if (res.status !== 200) errors++
    } catch {
      errors++
    }
    requests++
  }
}

try {
  await Promise.all(Array.from({ length: concurrency }, (_, i) => worker(i)))
} finally {
  const rssEnd = rssOf(server.pid)
  await server.stop()
  const growthMb = Math.max(0, (rssEnd - rssStart) / 1024 / 1024)
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  console.log(`Soak test finished: ${requests} requests in ${seconds}s, ${errors} errors, VmRSS growth ${growthMb.toFixed(1)} MB (concurrency ${concurrency})`)
  if (errors > 0) process.exitCode = 1
  if (requests < 30) { console.error('Soak test too few requests'); process.exitCode = 1 }
  if (growthMb > 256) { console.error('Soak test memory growth exceeded 256 MB'); process.exitCode = 1 }
}

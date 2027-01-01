import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

export async function getFreePort() {
  return await new Promise((resolvePort, reject) => {
    const srv = createServer()
    srv.once('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => resolvePort(port))
    })
  })
}

export async function startBuiltServer() {
  const port = await getFreePort()
  const child = spawn(process.execPath, ['.output/server/index.mjs'], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      NITRO_PORT: String(port),
      NITRO_HOST: '127.0.0.1',
      NUXT_PUBLIC_DEMO: 'true'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  })
  let logs = ''
  child.stdout.on('data', (chunk) => { logs += String(chunk).slice(0, 4000) })
  child.stderr.on('data', (chunk) => { logs += String(chunk).slice(0, 4000) })
  const baseUrl = `http://127.0.0.1:${port}`
  const deadline = Date.now() + 45000
  let exited = false
  child.once('exit', () => { exited = true })
  try {
    while (Date.now() < deadline) {
      if (exited) throw new Error(`Nuxt server exited during startup:\n${logs}`)
      try {
        const res = await fetch(`${baseUrl}/login`, { signal: AbortSignal.timeout(1500) })
        if (res.status < 500) {
          return {
            baseUrl,
            pid: child.pid,
            logs: () => logs,
            stop: async () => {
              if (!child.killed) child.kill('SIGTERM')
              await Promise.race([
                new Promise((r) => child.once('exit', r)),
                new Promise((r) => setTimeout(r, 3000))
              ])
              if (child.exitCode === null) child.kill('SIGKILL')
            }
          }
        }
      } catch { /* server still booting */ }
      await new Promise((r) => setTimeout(r, 400))
    }
    throw new Error(`Nuxt server did not become ready in 45s:\n${logs}`)
  } catch (error) {
    if (child.exitCode === null) child.kill('SIGKILL')
    throw error
  }
}

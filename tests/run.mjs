import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const url = 'http://127.0.0.1:5184'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5184', '--strictPort'], {stdio: 'inherit'})
try {
  let ready = false
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(url)).ok) { ready = true; break } } catch {}
    await sleep(150)
  }
  if (!ready) throw new Error('Test server did not start')
  const test = spawn(process.execPath, ['tests/e2e.mjs'], {stdio: 'inherit', env: {...process.env, TEST_URL: url}})
  const code = await new Promise(resolve => test.on('exit', resolve))
  if (code !== 0) process.exitCode = 1
} finally { server.kill() }

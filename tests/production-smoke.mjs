import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import assert from 'node:assert/strict'

const base = 'http://127.0.0.1:5185/1/'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5185', '--strictPort', '--base', '/1/'], {stdio: 'inherit'})
let browser
try {
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(base)).ok) break } catch {}
    await sleep(150)
  }
  browser = await chromium.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true, args: ['--use-fake-device-for-media-stream']
  })
  const context = await browser.newContext({permissions: ['camera'], viewport: {width: 390, height: 844}})
  const page = await context.newPage()
  const failures = []
  page.on('pageerror', e => failures.push(e.message))
  page.on('response', r => { if (r.status() >= 400) failures.push(r.status() + ' ' + r.url()) })
  await page.goto(base)
  await page.getByRole('heading', {name: "Yuan's Birthday Card"}).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.evaluate(() => document.fonts.check('16px "WenKai Hand"')), true)
  await page.getByRole('button', {name: '开启生日惊喜'}).click()
  await page.getByRole('button', {name: '跳过动画'}).click()
  await page.getByRole('button', {name: '跳过动画'}).click()
  await page.getByRole('button', {name: '点击吹灭蜡烛'}).click()
  await page.getByRole('button', {name: '翻页，进入回忆星河'}).click({timeout: 20000})
  await page.waitForFunction(() => [...document.querySelectorAll('.photo-thumb img')].length === 5 &&
    [...document.querySelectorAll('.photo-thumb img')].every(i => i.complete && i.naturalWidth > 0))
  await page.getByRole('button', {name: '开启手势识别'}).click()
  await page.locator('video.camera-preview').waitFor({timeout: 90000})
  await sleep(1000)
  assert.ok(page.workers().some(w => w.url().includes('hand.worker')), 'Hand inference should run in a worker')
  await page.getByRole('button', {name: '关闭摄像头'}).click()
  assert.equal(await page.locator('video').evaluate(v => v.srcObject === null), true)
  await page.getByRole('button', {name: '汇聚成心'}).click()
  await page.getByRole('button', {name: /打开生日信封/}).click()
  await page.getByRole('button', {name: '打开生日信封'}).click()
  await page.getByRole('button', {name: '显示全文'}).click()
  await page.getByRole('button', {name: '跳过引线动画'}).click()
  await page.getByText('点一下苹果，看看它藏着什么').waitFor()
  await page.getByRole('button', {name: '点击苹果，看看它藏着什么'}).click()
  await page.getByRole('heading', {name: '昭昭如愿，万事胜意！'}).waitFor()
  assert.deepEqual(failures, [])
  console.log('Production subpath, fonts, photos, worker camera and full flow passed')
} finally {
  await browser?.close()
  server.kill()
}

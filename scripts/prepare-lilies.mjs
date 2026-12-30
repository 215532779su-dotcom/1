import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const [bouquet, lily] = process.argv.slice(2)
if (!bouquet || !lily) throw new Error('请提供百合花束和单朵百合参考图的路径。')
await mkdir('public/art', { recursive: true })
const { data, info } = await sharp(bouquet).extract({ left: 0, top: 688, width: 1179, height: 1179 })
  .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width, height } = info
const visited = new Uint8Array(width * height)
const queue = new Int32Array(width * height)
let head = 0, tail = 0
function add(p) {
  if (p < 0 || p >= visited.length || visited[p]) return
  const k = p * 4
  if (Math.max(Math.abs(data[k] - 186), Math.abs(data[k+1] - 186), Math.abs(data[k+2] - 186)) > 15) return
  visited[p] = 1
  queue[tail++] = p
}
for (let x = 0; x < width; x++) { add(x); add((height - 1) * width + x) }
for (let y = 0; y < height; y++) { add(y * width); add(y * width + width - 1) }
while (head < tail) {
  const p = queue[head++], x = p % width
  data[p * 4 + 3] = 0
  if (x > 0) add(p - 1)
  if (x < width - 1) add(p + 1)
  add(p - width); add(p + width)
}
let left = width, top = height, right = 0, bottom = 0
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  if (!data[(y * width + x) * 4 + 3]) continue
  left = Math.min(left, x); right = Math.max(right, x)
  top = Math.min(top, y); bottom = Math.max(bottom, y)
}
await sharp(data, { raw: { width, height, channels: 4 } })
  .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
  .resize({ height: 650 }).webp({ quality: 94 }).toFile('public/art/lily-bouquet.webp')
await sharp(lily).extract({ left: 0, top: 688, width: 1179, height: 1179 })
  .resize(500, 500).webp({ quality: 92 }).toFile('public/art/lily-print.webp')

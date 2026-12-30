import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

// Original, repeatable blue-pencil paper texture. No external image required.
const width = 1600, height = 1000
let seed = 14321
const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
const pixels = Buffer.alloc((width * 3 + 1) * height)
for (let y = 0; y < height; y++) {
  const row = y * (width * 3 + 1)
  for (let x = 0; x < width; x++) {
    const u = x / width, v = y / height
    const light = Math.max(0, 1 - Math.hypot((u - .46) * 1.25, (v - .62) * .95))
    const brush = Math.sin(x * .018 + y * .10 + Math.sin(x * .009) * 5) * 1.8
      + Math.sin(x * .004 - y * .012) * 3
    const grain = (random() + random() + random() - 1.5) * 19 + (random() > .993 ? 31 : 0)
    const p = row + 1 + x * 3
    pixels[p] = Math.max(0, Math.min(255, 27 + light * 34 + brush + grain))
    pixels[p + 1] = Math.max(0, Math.min(255, 54 + light * 64 + brush + grain))
    pixels[p + 2] = Math.max(0, Math.min(255, 94 + light * 79 + brush + grain))
  }
}
const table = Array.from({length: 256}, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function chunk(type, data) {
  const name = Buffer.from(type), body = Buffer.concat([name, data])
  let crc = 0xffffffff
  for (const b of body) crc = table[(crc ^ b) & 255] ^ (crc >>> 8)
  const size = Buffer.alloc(4), tail = Buffer.alloc(4)
  size.writeUInt32BE(data.length); tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0)
  return Buffer.concat([size, body, tail])
}
const header = Buffer.alloc(13)
header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2
writeFileSync('public/sky-paper.png', Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header),
  chunk('IDAT', deflateSync(pixels, {level: 8})), chunk('IEND', Buffer.alloc(0)),
]))

import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const files = process.argv.slice(2)
if (files.length !== 5) throw new Error('请按展示顺序提供五张图片的路径。')
await mkdir('public/photos', { recursive: true })
for (const [i, file] of files.entries()) {
  await sharp(file).rotate().resize({
    width: 1400, height: 1800, fit: 'inside', withoutEnlargement: true
  }).webp({ quality: 88 }).toFile(`public/photos/memory-${String(i + 1).padStart(2, '0')}.webp`)
}

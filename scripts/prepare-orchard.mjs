import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

// Usage: node scripts/prepare-orchard.mjs tree.jpg apple.jpg
const [treeFile, appleFile] = process.argv.slice(2)
if (!treeFile || !appleFile) throw new Error('Provide the tree and apple image paths')
mkdirSync('public/art', {recursive: true})
async function isolate(input, crop, mode, output) {
  const {data, info} = await sharp(input).extract(crop).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const out = Buffer.alloc(info.width * info.height * 4)
  let left = info.width, top = info.height, right = 0, bottom = 0
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3, j = (y * info.width + x) * 4
    let [r,g,b] = data.subarray(i, i+3), alpha = 0
    if (mode === 'tree') {
      // Remove the off-white paper while keeping pale pencil marks and yellow stars.
      const darkness = 250 - Math.min(r,g,b)
      const chroma = Math.max(r,g,b) - Math.min(r,g,b)
      alpha = Math.max(0, Math.min(1, (Math.max(darkness, chroma * 1.2) - 9) / 32))
    } else {
      const red = r - Math.max(g,b), green = g - Math.max(r,b)
      alpha = Math.max(0, Math.min(1, (Math.max(red, green) - 12) / 35))
      if (red > 30) { r = Math.max(0,r - 8); g = Math.min(255,g + 19); b = Math.min(255,b + 55) }
    }
    out[j] = r; out[j+1] = g; out[j+2] = b; out[j+3] = Math.round(alpha * 255)
    if (alpha > .08) { left = Math.min(left,x); right = Math.max(right,x); top = Math.min(top,y); bottom = Math.max(bottom,y) }
  }
  if (mode === 'tree') {
    // Restore the pale centers of the painted yellow stars.
    const w = info.width, h = info.height, distance = new Uint8Array(w*h).fill(100)
    for (let p=0; p<w*h; p++) {
      const [r,g,b] = out.subarray(p*4,p*4+3)
      if (r > 190 && g > 170 && b < 170 && r-b > 35 && r > g-12) distance[p] = 0
    }
    for (let y=1; y<h-1; y++) for (let x=1; x<w-1; x++) {
      const p=y*w+x
      distance[p] = Math.min(distance[p], distance[p-1]+1, distance[p-w]+1, distance[p-w-1]+1, distance[p-w+1]+1)
    }
    for (let y=h-2; y>0; y--) for (let x=w-2; x>0; x--) {
      const p=y*w+x
      distance[p] = Math.min(distance[p], distance[p+1]+1, distance[p+w]+1, distance[p+w-1]+1, distance[p+w+1]+1)
    }
    for (let p=0; p<w*h; p++) {
      if (distance[p] < 13 && Math.min(out[p*4],out[p*4+1],out[p*4+2]) > 210)
        out[p*4+3] = Math.max(out[p*4+3], Math.round(235 * (1-distance[p]/18)))
    }
  }
  await sharp(out, {raw:{width:info.width,height:info.height,channels:4}})
    .extract({left, top, width:right-left+1, height:bottom-top+1})
    .webp({quality:92, alphaQuality:100}).toFile(output)
}
await isolate(treeFile, {left:0,top:230,width:1179,height:875}, 'tree', 'public/art/star-tree.webp')
await isolate(appleFile, {left:80,top:110,width:220,height:175}, 'apple', 'public/art/painted-apple.webp')

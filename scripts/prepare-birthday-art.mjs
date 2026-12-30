import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { cleanCakeFlame } from './cake-flame-cutout.mjs'
const [cake, envelope] = process.argv.slice(2)
if (!cake || !envelope) throw new Error('Provide cake.jpg and envelope.png')
mkdirSync('public/art', {recursive:true})
const {data,info} = await sharp(cake).extract({left:250,top:20,width:685,height:430}).removeAlpha().raw().toBuffer({resolveWithObject:true})
const rgba = Buffer.alloc(info.width*info.height*4)
const bg = [...data.subarray(0,3)]
for(let y=0;y<info.height;y++) for(let x=0;x<info.width;x++) {
  const p=y*info.width+x, i=p*3, j=p*4
  const dist=Math.hypot(data[i]-bg[0],data[i+1]-bg[1],data[i+2]-bg[2])
  let a=Math.max(0,Math.min(1,(dist-9)/30))
  // The flame is animated separately.
  if(x>329 && x<370 && y<63) a=0
  rgba[j]=data[i];rgba[j+1]=data[i+1];rgba[j+2]=data[i+2];rgba[j+3]=Math.round(a*255)
}
await sharp(rgba,{raw:{width:info.width,height:info.height,channels:4}}).webp({quality:95}).toFile('public/art/cream-cake.webp')
await cleanCakeFlame('public/art/cream-cake.webp', 'public/art/cream-cake-clean.webp')
const outline = Buffer.from(`<svg width="955" height="1190" xmlns="http://www.w3.org/2000/svg">
<path d="M 0 573 L 77 388 L 77 284 L 198 284 L 487 0 L 785 284 L 878 284 L 878 399 L 953 573 L 955 1188 L 0 1190 Z" fill="white"/>
</svg>`)
await sharp(envelope).extract({left:120,top:735,width:955,height:1190}).ensureAlpha()
  .composite([{input:outline,blend:'dest-in'}]).webp({quality:94}).toFile('public/art/open-envelope.webp')

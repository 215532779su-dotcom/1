import subsetFont from 'subset-font'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

function sourceText(dir) {
  return readdirSync(dir, {withFileTypes:true}).map(e => e.isDirectory()
    ? sourceText(join(dir,e.name)) : /\.(tsx?|css)$/.test(e.name) ? readFileSync(join(dir,e.name),'utf8') : '').join('')
}
const ascii = Array.from({length: 95}, (_,i) => String.fromCharCode(i+32)).join('')
const decoder = new TextDecoder('gb18030')
let common = ''
for (let a=0xa1; a<=0xf7; a++) for (let b=0xa1; b<=0xfe; b++) common += decoder.decode(Uint8Array.of(a,b))
const chinese = [...new Set(ascii + common + sourceText('src') + '·…→✧✦，。！？「」')].join('')
for (const [file, text, output] of [
  ['assets/fonts/LXGWWenKai-Regular.ttf', chinese, 'public/fonts/WenKai-hand.woff2'],
  ['assets/fonts/ComicShannsMonoNerdFont-Regular.otf', ascii + '’–—→', 'public/fonts/ComicShanns-hand.woff2'],
  ['assets/fonts/BodoniModa.ttf', '0123456789', 'public/fonts/Bodoni-count.woff2'],
]) {
  const result = await subsetFont(readFileSync(file), text, {targetFormat:'woff2'})
  writeFileSync(output, result)
  console.log(output, result.length)
}

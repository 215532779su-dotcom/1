import subsetFont from 'subset-font'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

function sourceText(dir) {
  return readdirSync(dir, {withFileTypes:true}).map(e => e.isDirectory()
    ? sourceText(join(dir,e.name)) : /\.(tsx?|css)$/.test(e.name) ? readFileSync(join(dir,e.name),'utf8') : '').join('')
}
const ascii = Array.from({length: 95}, (_,i) => String.fromCharCode(i+32)).join('')
// The site uses fixed copy. Keep the downloadable font limited to its glyphs.
const chinese = [...new Set(ascii + sourceText('src') + '·…→✧✦，。！？「」')].join('')
for (const [file, text, output] of [
  ['assets/fonts/LXGWWenKai-Regular.ttf', chinese, 'public/fonts/WenKai-site.woff2'],
  ['assets/fonts/ComicShannsMonoNerdFont-Regular.otf', ascii + '’–—→', 'public/fonts/ComicShanns-hand.woff2'],
  ['assets/fonts/BodoniModa.ttf', '0123456789', 'public/fonts/Bodoni-count.woff2'],
]) {
  const result = await subsetFont(readFileSync(file), text, {targetFormat:'woff2'})
  writeFileSync(output, result)
  console.log(output, result.length)
}

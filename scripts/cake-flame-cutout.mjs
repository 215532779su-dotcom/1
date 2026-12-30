import sharp from 'sharp'

// Remove the original painted flame and its warm fringe from the candle.
export async function cleanCakeFlame(input, output) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (y < 55 || (x >= 330 && x <= 370 && y < 69) || (x > 500 && y < 60)) {
        data[(y * info.width + x) * 4 + 3] = 0
      }
    }
  }
  const cap = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}">
    <path d="M339 69 Q348 67 359 69 L359 71 Q349 70 339 71Z" fill="#7196aa"/>
    <path d="M340 69 Q349 67.5 358 69" fill="none" stroke="#a9bec8" stroke-width=".8"/>
    <path d="M350 68 Q351 65 349 62.5" fill="none" stroke="#534449" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`)
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .composite([{ input: cap }]).webp({ lossless: true }).toFile(output)
}

import { useEffect, useRef } from 'react'

function seeded(seed: number) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
}
type Point = [number, number]
function starPoints(radius: number, points: number, inner: number): Point[] {
  return Array.from({length: points * 2}, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / points
    const r = i % 2 ? radius * inner : radius
    return [Math.cos(a) * r, Math.sin(a) * r * (points === 8 && i % 4 === 0 ? 1.35 : 1)]
  })
}
function chalkLine(ctx: CanvasRenderingContext2D, pts: Point[], color: string, rand: () => number) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round'
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[(i + 1) % pts.length]
    ctx.globalAlpha = .66; ctx.lineWidth = 1.15
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke()
    const count = Math.ceil(Math.hypot(nx - x, ny - y) * 1.7)
    for (let k = 0; k < count; k++) {
      const t = rand(), px = x + (nx - x) * t + (rand() - .5) * 3
      const py = y + (ny - y) * t + (rand() - .5) * 3
      ctx.globalAlpha = .2 + rand() * .55
      ctx.fillRect(px, py, .5 + rand() * 1.1, .5 + rand() * 1.1)
    }
  }
  ctx.globalAlpha = 1
}

export function ChalkSky({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext('2d')!
    const layer = document.createElement('canvas'), ink = layer.getContext('2d')!
    let w = 0, h = 0, frame = 0, last = 0, elapsed = 0
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const twinkles: {x: number; y: number; r: number; phase: number}[] = []
    const resize = () => {
      w = innerWidth; h = innerHeight
      const dpr = Math.min(devicePixelRatio || 1, 1.25)
      el.width = layer.width = Math.round(w * dpr); el.height = layer.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ink.setTransform(dpr, 0, 0, dpr, 0, 0)
      const rand = seeded(8751)
      twinkles.length = 0
      for (let i = 0; i < 125; i++) {
        const x = rand() * w, y = rand() * h, r = .45 + rand() * 1.05
        ink.globalAlpha = .25 + rand() * .55
        ink.fillStyle = ['#d8edff','#fff0c2','#a4ddf8'][i % 3]
        ink.beginPath(); ink.arc(x, y, r, 0, Math.PI * 2); ink.fill()
        if (i % 7 === 0) twinkles.push({x, y, r: 2 + rand() * 3, phase: rand() * 6.28})
      }
      ink.globalAlpha = 1
      const motifs = [
        [.075,.22,23,8],[.91,.19,20,5],[.08,.69,16,5],[.92,.72,29,8],
        [.23,.09,12,5],[.76,.87,13,5],[.16,.9,10,5],[.84,.42,11,5],
      ]
      motifs.forEach(([u,v,r,n], i) => {
        ink.save(); ink.translate(u * w, v * h); ink.rotate((rand() - .5) * .3)
        chalkLine(ink, starPoints(r, n, n === 8 ? .26 : .48), ['#ffe6a9','#a4e5ef','#efbddb'][i % 3], rand)
        ink.restore()
      })
      // A small hand-drawn crescent at the edge of the sky.
      ink.save(); ink.translate(w * .87, h * .88); ink.rotate(-.25)
      const moon: Point[] = []
      for (let i = 0; i <= 24; i++) {
        const a = -1.2 + i / 24 * 3.8
        moon.push([Math.cos(a) * 17, Math.sin(a) * 17])
      }
      for (let i = 0; i <= 18; i++) {
        const t = i / 18
        moon.push([-14 + 20 * t + 7 * Math.sin(t * Math.PI), 8 - 24 * t])
      }
      chalkLine(ink, moon, '#f4c3d7', rand); ink.restore()
    }
    const draw = (now: number) => {
      if (!last) last = now
      if (now - last < 66 && elapsed > 0) {
        frame = requestAnimationFrame(draw)
        return
      }
      const dt = Math.min(now - last, 60); last = now
      if (!paused && !reduce) elapsed += dt
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(layer, 0, 0, w, h)
      twinkles.forEach(s => {
        ctx.globalAlpha = .22 + .28 * (1 + Math.sin(elapsed / 900 + s.phase)) / 2
        ctx.strokeStyle = '#fff0c8'; ctx.lineWidth = .9
        ctx.beginPath(); ctx.moveTo(s.x - s.r, s.y); ctx.lineTo(s.x + s.r, s.y)
        ctx.moveTo(s.x, s.y - s.r * 1.5); ctx.lineTo(s.x, s.y + s.r * 1.5); ctx.stroke()
      })
      // One slow meteor travels along the outer edge every 2.4 seconds.
      const t = (elapsed % 2400) / 2400
      if (!reduce) {
        const x = w * (.02 + t * .18), y = h * (.38 - t * .18)
        ctx.globalAlpha = Math.sin(t * Math.PI) * .8
        ctx.strokeStyle = '#ffe5ab'; ctx.lineWidth = 1.3; ctx.setLineDash([3, 4])
        ctx.beginPath(); ctx.moveTo(x - 28, y + 22); ctx.quadraticCurveTo(x - 14, y + 7, x, y); ctx.stroke()
        ctx.setLineDash([]); ctx.fillStyle = '#fff0c5'
        ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
      if (!paused && !reduce) frame = requestAnimationFrame(draw)
    }
    const onResize = () => {
      cancelAnimationFrame(frame)
      resize(); frame = requestAnimationFrame(draw)
    }
    resize(); addEventListener('resize', onResize); frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', onResize) }
  }, [paused])
  return <div className="space-bg chalk-sky" aria-hidden="true"><canvas ref={canvas}/></div>
}

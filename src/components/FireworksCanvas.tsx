import { useEffect, useRef } from 'react'

type Point = { x: number; y: number }
type Spark = Point & {
  vx: number; vy: number; age: number; life: number; size: number
  color: string; grain: number; glitter: boolean
}

// Each spark follows its own trajectory, leaving a short, fading pastel trail.
export function FireworksCanvas({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  useEffect(() => { pausedRef.current = paused }, [paused])
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let width = 0, height = 0, frame = 0, previous = 0, time = 0, next = 0
    let seed = 4127
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
    const sparks: Spark[] = []
    const colors = ['#f3b4c9', '#f4d992', '#a7dfe3', '#c7b8e6', '#eebba7', '#b8dcb7']
    const blooms = [
      [0, .17, .29], [.48, .82, .24], [1.12, .12, .70],
      [1.72, .89, .67], [2.35, .25, .18], [3.05, .76, .36]
    ]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => {
      width = innerWidth; height = innerHeight
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      el.width = Math.round(width * dpr); el.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const bloom = (u: number, v: number) => {
      const scale = Math.min(width, height) / 650
      const count = 68
      for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count + (random() - .5) * .09
        const speed = (100 + random() * 155) * Math.max(.65, scale)
        sparks.push({
          x: width * u, y: height * v,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: 1.55 + random() * 1.25, size: 1.7 + random() * 2.4,
          color: colors[(i + Math.floor(random() * 3)) % colors.length],
          grain: random() * Math.PI * 2, glitter: random() > .45
        })
      }
    }
    const draw = (now: number) => {
      if (!previous) previous = now
      const dt = Math.min((now - previous) / 1000, .04)
      previous = now
      if (!pausedRef.current) time += dt
      if (reduced && next === 0) {
        bloom(.17, .29); bloom(.82, .24); next = blooms.length
        for (const p of sparks) {
          const vx = p.vx, vy = p.vy
          p.x += vx * .43; p.y += vy * .43; p.age = .45
        }
      }
      if (!reduced) {
        while (next < blooms.length && time >= blooms[next][0]) {
          bloom(blooms[next][1], blooms[next][2]); next++
        }
      }
      ctx.clearRect(0, 0, width, height)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        if (!reduced && !pausedRef.current) {
          p.age += dt
          const drag = Math.exp(-.65 * dt)
          p.vx *= drag; p.vy = p.vy * drag + 36 * dt
          p.x += p.vx * dt; p.y += p.vy * dt
        }
        if (p.age >= p.life) { sparks.splice(i, 1); continue }
        const alpha = Math.min(1, (p.life - p.age) * .8) * .82
        const duration = Math.min(p.age, .32)
        const tx = p.x - p.vx * duration, ty = p.y - p.vy * duration + 18 * duration * duration
        const length = Math.hypot(p.x - tx, p.y - ty) || 1
        const nx = -(p.y - ty) / length, ny = (p.x - tx) / length
        const mx = (tx + p.x) / 2, my = (ty + p.y) / 2 - 1.5
        const r = p.size
        ctx.fillStyle = p.color; ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.quadraticCurveTo(mx + nx * r * .55, my + ny * r * .55, p.x + nx * r, p.y + ny * r)
        ctx.quadraticCurveTo(p.x + (p.x - tx) / length * r * 1.5, p.y + (p.y - ty) / length * r * 1.5, p.x - nx * r, p.y - ny * r)
        ctx.quadraticCurveTo(mx - nx * r * .55, my - ny * r * .55, tx, ty)
        ctx.fill()
        if (p.glitter) {
          ctx.globalAlpha = alpha * .56
          for (let j = 1; j <= 3; j++) {
            const f = j * .24
            const offset = Math.sin(p.grain + j * 2.1) * r * 2.2
            ctx.fillRect(tx + (p.x - tx) * f + nx * offset, ty + (p.y - ty) * f + ny * offset, 1.3, 1.3)
          }
        }
      }
      ctx.globalAlpha = 1
      if (!reduced) frame = requestAnimationFrame(draw)
    }
    resize(); addEventListener('resize', resize); frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvas} className="fireworks-canvas" aria-hidden="true"/>
}

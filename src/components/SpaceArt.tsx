import { useEffect, useRef } from 'react'

const star = 'M0 -9 Q2 -2 8 0 Q2 2 0 9 Q-2 2 -8 0 Q-2 -2 0 -9Z'
export function Spark({ x = 0, y = 0, size = 1, color = '#fff4c9' }: { x?: number; y?: number; size?: number; color?: string }) {
  return <path d={star} transform={`translate(${x} ${y}) scale(${size})`} fill={color} />
}

export function StarBackground({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    let w = 0, h = 0, frame = 0, last = 0
    const stars = Array.from({ length: 115 }, (_, i) => ({
      x: ((i * 73.31 + 13) % 997) / 997, y: ((i * 137.17 + 91) % 991) / 991,
      r: .55 + (i % 5) * .34, phase: i * 1.72,
    }))
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = w * dpr; el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (time: number) => {
      if (time - last > 32 || !last) {
        ctx.clearRect(0, 0, w, h)
        stars.forEach((s, i) => {
          const t = paused || reduced ? 0 : time / 1300
          const x = s.x * w, y = (s.y * h + Math.sin(t * .35 + s.phase) * 5)
          ctx.globalAlpha = .35 + .55 * (Math.sin(t + s.phase) + 1) / 2
          ctx.fillStyle = i % 7 === 0 ? '#fff1c5' : '#ffffff'
          ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill()
          if (i % 17 === 0) {
            ctx.strokeStyle = '#fff9e8'; ctx.lineWidth = .8
            ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y)
            ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke()
          }
        })
        ctx.globalAlpha = 1; last = time
      }
      frame = requestAnimationFrame(draw)
    }
    resize(); window.addEventListener('resize', resize); frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [paused])
  return <div className="space-bg" aria-hidden="true"><div className="nebula nebula-a" /><div className="nebula nebula-b" /><canvas ref={canvas} /></div>
}

export function PlanetArt() {
  return <svg viewBox="0 0 520 350" className="planet-art" aria-hidden="true">
    <defs>
      <radialGradient id="planet" cx=".28" cy=".2" r=".9"><stop stopColor="#fffef4"/><stop offset=".27" stopColor="#e3f5ff"/><stop offset=".63" stopColor="#a9b8f0"/><stop offset="1" stopColor="#8185ce"/></radialGradient>
      <linearGradient id="ring" x2="1" y2="1"><stop stopColor="#fff9dd"/><stop offset=".45" stopColor="#f7dce9"/><stop offset="1" stopColor="#e4e4ff"/></linearGradient>
      <radialGradient id="halo"><stop stopColor="#f2f4ff" stopOpacity=".8"/><stop offset="1" stopColor="#e9e9ff" stopOpacity="0"/></radialGradient>
      <clipPath id="planetClip"><circle cx="260" cy="168" r="104"/></clipPath>
    </defs>
    <ellipse cx="260" cy="174" rx="213" ry="157" fill="url(#halo)" />
    <g transform="rotate(-17 260 168)">
      <ellipse cx="260" cy="168" rx="184" ry="40" fill="none" stroke="#f6edee" strokeWidth="13" opacity=".48"/>
      <ellipse cx="260" cy="168" rx="194" ry="46" fill="none" stroke="#fff9e7" strokeWidth="1.4" opacity=".85"/>
    </g>
    <circle cx="260" cy="168" r="104" fill="url(#planet)" />
    <g clipPath="url(#planetClip)" fill="none">
      <path d="M137 131 Q219 100 285 127 T379 124 M141 151 Q219 121 288 148 T380 145 M139 185 Q227 147 294 176 T380 174 M145 210 Q222 179 290 201 T377 197" stroke="#fff" strokeWidth="12" opacity=".14"/>
      <path d="M147 143 Q224 112 294 140 T376 138 M142 192 Q231 158 293 187 T373 186" stroke="#fff" strokeWidth="2" opacity=".35"/>
    </g>
    <g transform="rotate(-17 260 168)">
      <path d="M76 168 A184 40 0 0 0 444 168" fill="none" stroke="url(#ring)" strokeWidth="13" strokeLinecap="round"/>
      <path d="M68 169 A192 46 0 0 0 452 169" fill="none" stroke="#fff6e0" strokeWidth="1.5"/>
    </g>
    <circle cx="91" cy="83" r="10" fill="#e7eaff"/><circle cx="87" cy="80" r="4" fill="#fff" opacity=".6"/>
    <circle cx="414" cy="252" r="7" fill="#f7dfdf"/>
    <Spark x={151} y={62} size={1.2}/><Spark x={380} y={63} size={1.5}/><Spark x={104} y={239} size={.85}/>
    <Spark x={352} y={285} size={.8}/><Spark x={44} y={143} size={.6}/><Spark x={466} y={113} size={.65}/>
    <path d="M174 302 Q257 325 338 305" fill="none" stroke="#f3e8ff" opacity=".55" strokeDasharray="2 7" strokeLinecap="round"/>
  </svg>
}

export function UmbrellaArt() {
  return <svg viewBox="0 0 540 410" className="umbrella-art" aria-hidden="true">
    <defs>
      <linearGradient id="canopy" x2=".8" y2="1"><stop stopColor="#d6e7e6"/><stop offset="1" stopColor="#8cabbc"/></linearGradient>
      <linearGradient id="underside" x2="0" y2="1"><stop stopColor="#f2d3cf"/><stop offset="1" stopColor="#dbaebd"/></linearGradient>
      <radialGradient id="umbrella-halo"><stop stopColor="#fff4d8" stopOpacity=".8"/><stop offset="1" stopColor="#f8e5ca" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="270" cy="237" rx="255" ry="174" fill="url(#umbrella-halo)"/>
    <g transform="rotate(12 270 194)" stroke="#718f9e" strokeWidth="2" strokeLinejoin="round">
      <path d="M270 90 L270 287 Q270 319 291 314 Q307 309 305 292" fill="none" stroke="#8495a0" strokeWidth="7" strokeLinecap="round"/>
      <path d="M111 168 Q132 63 269 55 Q400 60 430 168 Q398 147 374 179 Q345 151 315 183 Q286 155 255 183 Q221 154 190 182 Q155 150 111 168Z" fill="url(#underside)"/>
      <path d="M111 168 Q128 65 269 55 Q397 58 430 168 Q368 112 270 112 Q170 112 111 168Z" fill="url(#canopy)"/>
      <path d="M269 55 Q212 67 190 125 M269 55 Q268 73 270 112 M269 55 Q330 69 350 125" fill="none" opacity=".65"/>
      <path d="M269 55 l0 -12" strokeLinecap="round" strokeWidth="4"/>
      <path d="M270 112 Q245 138 255 183 M270 112 Q315 140 315 183 M190 125 Q185 153 190 182 M350 125 Q370 150 374 179" fill="none" stroke="#c49fae" opacity=".8"/>
    </g>
    <Spark x={86} y={201} size={1.1}/><Spark x={448} y={210} size={1.4}/><Spark x={145} y={295} size={.8}/>
    <Spark x={396} y={294} size={.75}/><Spark x={208} y={336} size={.7}/>
    <circle cx="94" cy="108" r="5" fill="#ebd4d7"/><circle cx="440" cy="92" r="4" fill="#f9e5c8"/>
    <g fill="#e8c5cf" opacity=".8"><path d="M118 258 q-17 -17 -17 -2 q0 9 15 9 q-8 13 0 12 q8 -1 8 -14Z"/><path d="M410 247 q-12 -15 -14 -3 q-1 9 12 10 q-6 11 2 10 q8 -1 7 -13Z"/></g>
  </svg>
}

export function Fireworks() {
  return <div className="fireworks" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((n) =>
    <svg key={n} viewBox="-80 -80 160 160" className="burst" style={{ left: `${[13, 76, 28, 83, 52, 8][n]}%`, top: `${[23, 18, 64, 62, 10, 75][n]}%`, animationDelay: `${n * .22}s`, color: ['#fff0bc','#f8d6ea','#d6e8ff'][n % 3] }}>
      {Array.from({length: 24}, (_, i) => <path key={i} d="M0 -20 Q3 -39 0 -64" transform={`rotate(${i * 15})`} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />)}
    </svg>)}</div>
}

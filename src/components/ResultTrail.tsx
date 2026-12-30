import { useLayoutEffect, useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'

export function ResultTrail({ word, paused, reduced, onDone }: {
  word: RefObject<HTMLSpanElement | null>; paused: boolean; reduced: boolean; onDone: () => void
}) {
  const [geometry, setGeometry] = useState({x: 0, y: 0, w: 0, h: 0})
  const remaining = useRef(4800)
  useLayoutEffect(() => {
    const measure = () => {
      const box = word.current?.getBoundingClientRect()
      if (box) setGeometry({x: box.left + box.width / 2, y: box.top + box.height / 2, w: innerWidth, h: innerHeight})
    }
    measure(); window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [word])
  useEffect(() => {
    if (reduced) { onDone(); return }
    if (paused) return
    const id = setInterval(() => {
      remaining.current -= 100
      if (remaining.current <= 0) { clearInterval(id); onDone() }
    }, 100)
    return () => clearInterval(id)
  }, [paused, reduced, onDone])
  const {x,y,w,h} = geometry
  const wave = Math.min(h * .82, Math.max(h * .58, y + h * .2))
  const d = `M${x} ${y + 15}
    C${x + (w - x) * .12} ${y + h * .08}, ${w * .12} ${wave}, ${w * .27} ${wave}
    C${w * .38} ${wave}, ${w * .46} ${wave - h * .13}, ${w * .53} ${wave - h * .04}
    C${w * .59} ${wave + h * .05}, ${w * .47} ${wave + h * .1}, ${w * .46} ${wave + h * .035}
    C${w * .45} ${wave - h * .03}, ${w * .55} ${wave + h * .05}, ${w * .6} ${wave + h * .07}
    C${w * .7} ${wave + h * .13}, ${w * .72} ${wave - h * .14}, ${w * .81} ${wave - h * .09}
    S${w * .94} ${wave + h * .05}, ${w * .99} ${wave - h * .04}`
  return createPortal(<div className="trail-overlay">
    {w > 0 && <>
      <svg className="trail-line" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={d} pathLength="1"/>
      </svg>
      <span className="trail-word" style={{left: x, top: y}}>结果</span>
    </>}
    <button className="trail-skip" onClick={onDone}>跳过引线动画</button>
  </div>, document.body)
}

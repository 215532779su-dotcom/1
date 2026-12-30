import { useEffect, useState } from 'react'
import { OrchardArt } from './OrchardArt'
import { GraduationScene } from './GraduationScene'

export function OrchardScene({ paused, reduced, onFinish, onReplay }: {
  paused: boolean; reduced: boolean; onFinish: () => void; onReplay: () => void
}) {
  const [time, setTime] = useState(0)
  const [hat, setHat] = useState(false)
  const ready = reduced || time >= 6200
  useEffect(() => {
    if (paused || ready) return
    const id = setInterval(() => setTime(t => Math.min(6200, t + 100)), 100)
    return () => clearInterval(id)
  }, [paused, ready])
  useEffect(() => { window.scrollTo({top: 0, behavior: 'instant'}) }, [])
  if (hat) return <GraduationScene onReplay={onReplay}/>
  return <section className={`orchard-scene scene-enter ${ready ? 'orchard-finished' : ''}`}>
    <div className="scene-heading"><h2 className="scene-label orchard-eyebrow">THE ORCHARD</h2></div>
    <OrchardArt ready={ready} onApple={() => { setHat(true); onFinish() }}/>
    <p className="orchard-prompt">{ready ? '点一下苹果，看看它藏着什么' : '苹果即将落下……'}</p>
    {!ready && <button className="text-button" onClick={() => setTime(6200)}>跳过落下动画</button>}
  </section>
}

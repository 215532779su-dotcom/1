import { useCallback, useEffect, useRef, useState } from 'react'
import { letter } from '../data/content'
import { WishCoverArt } from './WishCoverArt'
import { ResultTrail } from './ResultTrail'
import { OrchardScene } from './OrchardScene'

export function LetterScene({ paused, reduced, onFinish, onReplay }: {
  paused: boolean; reduced: boolean; onFinish: () => void; onReplay: () => void
}) {
  const [open, setOpen] = useState(false)
  const [chars, setChars] = useState(0)
  const [phase, setPhase] = useState<'letter'|'trail'|'orchard'>('letter')
  const word = useRef<HTMLSpanElement>(null)
  const complete = chars >= letter.length
  const enterOrchard = useCallback(() => setPhase('orchard'), [])
  useEffect(() => {
    if (!open || paused || complete) return
    if (reduced) { setChars(letter.length); return }
    const id = setInterval(() => setChars(n => Math.min(letter.length, n + 1)), 65)
    return () => clearInterval(id)
  }, [open, paused, complete, reduced])
  useEffect(() => {
    if (!complete || phase !== 'letter' || paused) return
    if (reduced) { setPhase('orchard'); return }
    const id = setTimeout(() => setPhase('trail'), 2500)
    return () => clearTimeout(id)
  }, [complete, phase, paused, reduced])
  if (phase === 'orchard') return <OrchardScene paused={paused} reduced={reduced} onFinish={onFinish} onReplay={onReplay}/>
  return <section className="letter-scene scene-enter">
    <div className="letter-layout">
      <div className={`wish-cover ${open ? 'cover-open' : ''}`}>
        <div className="cover-art"><WishCoverArt open={open}/></div>
        {!open ? <button className="cover-open-button" onClick={() => setOpen(true)} aria-label="打开生日信封">
          <span>点击封面，拆开生日来信</span>
        </button> : <div className="letter-paper">
          <div className="letter-kicker">BIRTHDAY LETTER</div>
          <p className="letter-text" onClick={() => setChars(letter.length)}>{complete
            ? <>{letter.slice(0, -3)}<span className="fruit-word" ref={word}>结果</span>。</>
            : letter.slice(0, chars)}</p>
          {!complete && <button className="text-button" onClick={() => setChars(letter.length)}>显示全文</button>}
        </div>}
      </div>
    </div>
    {phase === 'trail' && <ResultTrail word={word} paused={paused} reduced={reduced} onDone={enterOrchard}/>}
  </section>
}

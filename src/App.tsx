import { useCallback, useEffect, useRef, useState } from 'react'
import { ChalkSky } from './components/ChalkSky'
import { CosmosHero } from './components/CosmosIllustrations'
import { FireworksCanvas } from './components/FireworksCanvas'
import { PaintedCake } from './components/PaintedCake'
import { MemoryGallery } from './components/MemoryGallery'
import { LetterScene } from './components/LetterScene'
import { useBirthdayAudio } from './hooks/useBirthdayAudio'
import { useMicrophone } from './hooks/useMicrophone'
import { blessings } from './data/content'
import { photos } from './data/content'
import { assetUrl } from './assetUrl'

type Scene = 'invite' | 'countdown' | 'title' | 'cake' | 'barrage' | 'gallery' | 'letter'
const durations: Partial<Record<Scene, number>> = { countdown: 22000, title: 5200, barrage: 4300 }
const next: Partial<Record<Scene, Scene>> = { countdown: 'title', title: 'cake' }

const wishPositions = [
  [8,8],[24,12],[40,7],[56,13],[72,7],[89,11],
  [7,24],[21,27],[35,20],[49,25],[64,21],[78,27],[93,22],
  [9,39],[25,34],[41,40],[57,34],[73,40],[90,35],
  [7,53],[21,48],[35,55],[49,49],[64,54],[78,48],[93,54],
  [8,66],[24,60],[41,67],[57,61],[73,67],[90,62],
  [8,79],[24,73],[39,80],[55,74],[71,81],[89,75],
  [8,92],[24,86],[40,92],[56,87],[73,92],[90,88]
]

function useStageClock(scene: Scene, paused: boolean, advance: (s: Scene) => void, reduced: boolean) {
  const [elapsed, setElapsed] = useState(0)
  const clock = useRef(0)
  useEffect(() => { clock.current = 0; setElapsed(0) }, [scene])
  useEffect(() => {
    const duration = durations[scene]
    if (!duration || paused) return
    let previous = performance.now()
    let displayed = -1
    const id = setInterval(() => {
      const now = performance.now()
      clock.current = Math.min(duration, clock.current + Math.min(now - previous, 250))
      previous = now
      const marker = scene === 'countdown' ? Math.floor(clock.current / 2200)
        : scene === 'barrage' ? Number(clock.current >= 4000) : 0
      if (marker !== displayed) {
        displayed = marker
        setElapsed(clock.current)
      }
      if (clock.current >= duration) {
        clearInterval(id)
        if (next[scene]) advance(next[scene]!)
      }
    }, reduced && scene === 'title' ? 50 : 80)
    return () => clearInterval(id)
  }, [scene, paused, advance, reduced])
  return elapsed
}

function CakeScene({ onBlow }: { onBlow: () => void }) {
  const [out, setOut] = useState(false)
  const finish = useCallback(() => { setOut(true) }, [])
  const mic = useMicrophone(finish)
  useEffect(() => {
    if (!out) return
    mic.stop()
    const t = setTimeout(onBlow, 1100)
    return () => clearTimeout(t)
  }, [out, onBlow, mic.stop])
  return <section className="cake-scene scene-enter">
    <div className="scene-heading"><h2 className="scene-label wish-script">Make a Wish</h2></div>
    <PaintedCake flame={mic.level} out={out}/>
    <p className="scene-prompt">对着麦克风轻轻吹气，许下你的生日愿望。</p>
    <div className="button-row">
      <button className="primary" disabled={out || mic.status === 'starting'} onClick={() => mic.status === 'listening' ? mic.stop() : void mic.start()}>
        {mic.status === 'listening' ? '关闭麦克风' : mic.status === 'starting' ? '等待授权……' : '开启麦克风'}
      </button>
      <button className="pill" disabled={out} onClick={finish}>点击吹灭蜡烛</button>
    </div>
    <p className="privacy">{mic.status === 'listening' ? '正在检测，请持续轻吹约一秒。' : '麦克风仅用于本地声音检测，不保存、不上传录音。'} {mic.error}</p>
  </section>
}

export default function App() {
  const [scene, setScene] = useState<Scene>('invite')
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [, setFinished] = useState(false)
  const audio = useBirthdayAudio()
  const advance = useCallback((s: Scene) => setScene(s), [])
  const elapsed = useStageClock(scene, paused, advance, reduced)
  const onBlow = useCallback(() => setScene('barrage'), [])
  const onFinish = useCallback(() => setFinished(true), [])
  const started = scene !== 'invite'
  useEffect(() => {
    if (!started) return
    let cancelled = false
    const images: HTMLImageElement[] = []
    const paths = ['/art/cream-cake-clean.webp', ...photos.map(p => p.src),
      '/art/open-envelope.webp', '/art/lily-bouquet.webp', '/art/star-tree.webp', '/art/painted-apple.webp']
    const load = (index: number) => {
      if (cancelled || index >= paths.length) return
      const image = new Image()
      image.fetchPriority = 'low'
      image.onload = image.onerror = () => load(index + 1)
      images.push(image)
      image.src = assetUrl(paths[index])
    }
    const timer = window.setTimeout(() => load(0), 700)
    return () => {
      cancelled = true; clearTimeout(timer)
      images.forEach(image => { image.onload = image.onerror = null })
    }
  }, [started])
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (scene === 'invite' || !audio.enabled || paused) audio.stop()
    else if (scene !== 'countdown') audio.play()
    return () => audio.stop()
  }, [scene, audio.enabled, paused, audio.play, audio.stop])
  const replay = () => { audio.stop(); audio.setEnabled(true); audio.setVolume(.35); setPaused(false); setFinished(false); setScene('invite'); window.scrollTo({top: 0}) }
  const skip = () => {
    if (scene === 'countdown') setScene('title')
    else if (scene === 'title') setScene('cake')
    else if (scene === 'barrage') setScene('gallery')
  }
  return <div className={`app-shell ${paused ? 'is-paused' : ''} ${reduced ? 'reduced' : ''}`}>
    <svg className="pencil-defs" aria-hidden="true" width="0" height="0"><defs>
      <filter id="pencil-texture" x="-3%" y="-3%" width="106%" height="106%">
        <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs></svg>
    <ChalkSky paused={paused}/>
    {scene === 'title' && <FireworksCanvas paused={paused}/>}
    <header className="site-header">
      <div className="header-actions">
        <button className="music-note" aria-label={audio.enabled ? '关闭音乐' : '开启音乐'} title={audio.enabled ? '关闭音乐' : '开启音乐'} aria-pressed={audio.enabled}
          onClick={() => { audio.unlock(); audio.setEnabled(!audio.enabled) }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18 Q9 12 9 5 L20 3 Q19 9 20 16 M9 8 Q15 7 20 6"/><path d="M3 20 Q2 17 6 16 Q10 15 9 18 Q8 21 4 21Z M14 18 Q13 15 17 14 Q21 13 20 16 Q19 19 15 19Z" fill="currentColor"/>
            {!audio.enabled && <path d="M3 3l18 18" strokeWidth="2"/>}
          </svg>
        </button>
      </div>
    </header>
    <main className={`main-stage stage-${scene}`}>
      {scene === 'invite' && <section className="invite-card scene-enter">
        <div className="invite-copy">
          <h1>Yuan's Birthday Card</h1>
          <p className="script-title">Yuan's Birthday Universe</p>
          <p className="invite-description">为媛的 24 岁，收集星光与祝福。</p>
          <button className="primary start-button" onClick={() => { audio.unlock(); setScene('countdown') }}>开启生日惊喜 <span aria-hidden="true">→</span></button>
        </div>
        <div className="invite-illustration"><CosmosHero/></div>
      </section>}
      {scene === 'countdown' && <section className="countdown-scene" aria-live="polite">
        <span className="eyebrow">STARLIGHT COUNTDOWN</span>
        <div key={Math.max(1, 10 - Math.floor(elapsed / 2200))} className="count-number">{Math.max(1, 10 - Math.floor(elapsed / 2200))}</div>
        <p>星星正在为你点亮</p>
      </section>}
      {scene === 'title' && <section className="title-scene scene-enter">
        <span className="eyebrow">FOR YOUR 24TH BIRTHDAY</span><h2 className="script-title">Happy Birthday</h2><h3>媛</h3>
        <p>愿这一刻的星光，永远为你闪烁。</p>
      </section>}
      {scene === 'cake' && <CakeScene onBlow={onBlow}/>}
      {scene === 'barrage' && <section className="wish-wall">
        <div className="wish-popups">{blessings.map((b, i) => {
          const cell = (i * 17) % blessings.length
          const [ax, ay] = wishPositions[cell]
          const dx = ((i * 29 % 13) - 6) * .26
          const dy = ((i * 19 % 11) - 5) * .28
          const width = [10.5, 14, 12, 16, 11.5, 15][i % 6]
          const mobileWidth = [29, 32, 30, 33, 31][i % 5]
          const clampX = (x: number, w: number) => Math.max(w / 2 + 1, Math.min(99 - w / 2, x))
          const x = clampX(ax + dx, width)
          const row = Math.floor(cell / 3)
          const mx = clampX((cell >= 42 ? [28, 72][cell - 42] : [16, 50, 84][cell % 3]) + dx + (row % 2 ? 1.2 : -1.2), mobileWidth)
          const my = 6.5 + row * 6 + ((cell % 3) - 1) * 1.15
          const compactWidth = [18, 20, 19, 21][i % 4]
          const compactX = clampX((cell % 5 + .5) * 20 + dx, compactWidth)
          return <div key={b} className={`wish-popup wish-tone-${((i * 13) ^ ((i >> 1) * 7)) % 4}`} style={{
            '--delay': `${i * .018}s`, '--tilt': `${((i * 7 % 9) - 4) * .35}deg`,
            '--wide-x': `${x}%`, '--wide-y': `${ay + dy}%`, '--wide-w': `${width}%`,
            '--narrow-x': `${mx}%`, '--narrow-y': `${my}%`, '--narrow-w': `${mobileWidth}%`,
            '--compact-x': `${compactX}%`, '--compact-y': `${8 + Math.floor(cell / 5) * 10 + dy}%`, '--compact-w': `${compactWidth}%`
          } as React.CSSProperties}><small>✦ &nbsp; BIRTHDAY WISH</small><span>{b}</span></div>
        })}</div>
        {elapsed >= 4000 && <button className="wall-next" aria-label="翻页，进入回忆星河" onClick={() => setScene('gallery')}><span>点击翻页 →</span></button>}
      </section>}
      {scene === 'gallery' && <MemoryGallery onEnvelope={() => setScene('letter')}/>}
      {scene === 'letter' && <LetterScene paused={paused} reduced={reduced} onFinish={onFinish} onReplay={replay}/>}
    </main>
    {['countdown','title'].includes(scene) && <button className="scene-skip" onClick={skip}>跳过动画 →</button>}
  </div>
}

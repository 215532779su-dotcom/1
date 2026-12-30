import { useEffect, useRef, useState } from 'react'
import { photos } from '../data/content'
import { MemoryIllustration } from './Illustrations'
import { useHandCamera, type Gesture } from '../hooks/useHandCamera'
import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { assetUrl } from '../assetUrl'

function Picture({ index }: { index: number }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <MemoryIllustration index={index}/>
    : <img src={assetUrl(photos[index].src)} alt={`回忆照片 ${index + 1}`} onError={() => setFailed(true)} />
}

export function MemoryGallery({ onEnvelope }: { onEnvelope: () => void }) {
  const [mode, setMode] = useState<Gesture>('spread')
  const [arranged, setArranged] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const camera = useHandCamera(setMode)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const id = setTimeout(() => setArranged(true), 350)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (selected !== null) dialog.current?.showModal()
    else dialog.current?.close()
  }, [selected])
  return <section className="gallery-scene scene-enter">
    <div className="scene-heading"><h2 className="scene-label">MEMORY ORBIT</h2></div>
    <div className={`gallery-field ${mode} ${arranged ? 'archived' : 'scattered'}`} aria-label={mode === 'heart' ? '心形照片排列' : '照片拼贴'}>
      <svg className="heart-outline" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M300 350 C240 306 65 205 70 115 C75 22 215 12 300 105 C385 12 525 22 530 115 C535 205 360 306 300 350Z" />
      </svg>
      {photos.map((p, i) => {
        const spread = [[17,48],[34,37],[51,58],[68,39],[84,54]]
        const mobile = [[26,22],[71,32],[28,57],[72,65],[48,82]]
        const heart = [[33,22],[67,22],[23,48],[77,48],[50,76]]
        const scatter = [[43,40],[48,44],[53,50],[56,43],[59,54]]
        const [sx, sy] = spread[i], [mx, my] = mobile[i], [hx, hy] = heart[i]
        const style = {
          '--sx': `${sx}%`, '--sy': `${sy}%`, '--mx': `${mx}%`, '--my': `${my}%`,
          '--hx': `${hx}%`, '--hy': `${hy}%`,
          '--scatter-x': `${scatter[i][0]}%`, '--scatter-y': `${scatter[i][1]}%`,
          '--angle': `${[-11, 7, -5, 9, -8][i]}deg`, '--layer': [1, 2, 5, 3, 4][i],
        } as React.CSSProperties
        return <div className="photo-position" key={p.src} style={style}>
          <button className="photo-card" onClick={() => setSelected(i)} aria-label={`放大查看照片 ${i + 1}`}>
            <span className="photo-thumb"><Picture index={i}/></span>
          </button>
        </div>
      })}
    </div>
    <div className="gallery-controls">
      <div className="button-row">
        <button className={mode === 'spread' ? 'pill active' : 'pill'} onClick={() => { setArranged(true); setMode('spread') }} aria-pressed={mode === 'spread'}>散开照片</button>
        <button className={mode === 'heart' ? 'pill active' : 'pill'} onClick={() => { setArranged(true); setMode('heart') }} aria-pressed={mode === 'heart'}>汇聚成心</button>
        <button className="pill" onClick={() => camera.status === 'active' || camera.status === 'starting' ? camera.stop() : void camera.start()}>
          {camera.status === 'starting' ? '取消手势加载' : camera.status === 'active' ? '关闭摄像头' : '开启手势识别'}
        </button>
      </div>
      <p className="privacy" role="status">{camera.status === 'starting' ? '正在加载手势识别，请稍候……' : '摄像头仅在本地识别手势，不保存、不上传视频。'}{camera.error}</p>
      <video ref={camera.video} autoPlay playsInline muted className={camera.status === 'active' ? 'camera-preview' : 'camera-hidden'} />
      {mode === 'heart' && <button className="primary" onClick={() => { camera.stop(); onEnvelope() }}>打开生日信封 <span aria-hidden="true">→</span></button>}
    </div>
    <dialog ref={dialog} className="photo-dialog" onClose={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}>
      {selected !== null && <><button className="dialog-close" onClick={() => setSelected(null)} aria-label="关闭照片"><svg viewBox={`0 0 ${faXmark.icon[0]} ${faXmark.icon[1]}`} aria-hidden="true"><path fill="currentColor" d={faXmark.icon[4] as string}/></svg></button>
        <div className="dialog-picture"><Picture key={selected} index={selected}/></div></>}
    </dialog>
  </section>
}

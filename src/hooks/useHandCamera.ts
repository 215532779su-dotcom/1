import { useCallback, useEffect, useRef, useState } from 'react'
import type { HandLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision'
import { assetUrl } from '../assetUrl'

export type Gesture = 'spread' | 'heart'
function classify(points: NormalizedLandmark[]): Gesture | null {
  const distance = (a: number, b: number) => Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y)
  const extended = [8,12,16,20].filter(t => distance(t, 0) > distance(t - 2, 0) * 1.16).length
  return extended >= 3 ? 'spread' : extended <= 1 ? 'heart' : null
}

export function useHandCamera(onGesture: (g: Gesture) => void) {
  const video = useRef<HTMLVideoElement>(null)
  const media = useRef<MediaStream | null>(null)
  const detector = useRef<HandLandmarker | null>(null)
  const frame = useRef(0), generation = useRef(0)
  const callback = useRef(onGesture); callback.current = onGesture
  const [status, setStatus] = useState<'idle'|'starting'|'active'|'error'>('idle')
  const [error, setError] = useState('')
  const stop = useCallback(() => {
    generation.current++
    cancelAnimationFrame(frame.current)
    media.current?.getTracks().forEach(t => t.stop()); media.current = null
    if (video.current) video.current.srcObject = null
    detector.current?.close(); detector.current = null
    setStatus('idle')
  }, [])
  useEffect(() => () => { stop() }, [stop])
  const start = async () => {
    stop(); const token = generation.current
    setStatus('starting'); setError('')
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('secure context required')
      const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user', width: 320, height: 240}, audio: false})
      if (token !== generation.current) { stream.getTracks().forEach(t => t.stop()); return }
      media.current = stream
      const el = video.current
      if (!el) throw new Error('video unavailable')
      el.srcObject = stream; await el.play()
      const { FilesetResolver, HandLandmarker: Landmarker } = await import('@mediapipe/tasks-vision')
      const files = await FilesetResolver.forVisionTasks(assetUrl('/vision'))
      const model = await Landmarker.createFromOptions(files, {
        baseOptions: {modelAssetPath: assetUrl('/vision/hand_landmarker.task'), delegate: 'CPU'},
        runningMode: 'VIDEO', numHands: 1,
        minHandDetectionConfidence: .55, minTrackingConfidence: .55,
      })
      if (token !== generation.current) { model.close(); return }
      detector.current = model; setStatus('active')
      let lastTime = -1, lastRun = 0, candidate: Gesture | null = null, count = 0
      const tick = (now: number) => {
        if (now - lastRun > 80 && el.readyState >= 2 && el.currentTime !== lastTime) {
          lastRun = now; lastTime = el.currentTime
          try {
            const result = model.detectForVideo(el, now)
            const gesture = result.landmarks[0] ? classify(result.landmarks[0]) : null
            if (gesture && gesture === candidate) count++
            else { candidate = gesture; count = gesture ? 1 : 0 }
            if (candidate && count === 5) callback.current(candidate)
          } catch {
            stop(); setStatus('error'); setError('手势识别无法运行，请使用下方按钮。'); return
          }
        }
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    } catch {
      if (token !== generation.current) return
      stop(); setStatus('error'); setError('摄像头或手势模型不可用，请检查权限并使用 HTTPS 或 localhost，或使用按钮。')
    }
  }
  return {video, status, error, start, stop}
}

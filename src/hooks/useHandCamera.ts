import { useCallback, useEffect, useRef, useState } from 'react'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { assetUrl } from '../assetUrl'
import { classify, type Gesture, type HandRequest, type HandResponse } from './handProtocol'

export type { Gesture } from './handProtocol'

export function useHandCamera(onGesture: (g: Gesture) => void) {
  const video = useRef<HTMLVideoElement>(null)
  const media = useRef<MediaStream | null>(null)
  const detector = useRef<HandLandmarker | null>(null)
  const worker = useRef<Worker | null>(null)
  const cancelInit = useRef<(() => void) | null>(null)
  const frame = useRef(0), generation = useRef(0)
  const callback = useRef(onGesture); callback.current = onGesture
  const [status, setStatus] = useState<'idle'|'starting'|'active'|'error'>('idle')
  const [error, setError] = useState('')
  const stop = useCallback(() => {
    generation.current++
    cancelAnimationFrame(frame.current)
    cancelInit.current?.(); cancelInit.current = null
    worker.current?.terminate(); worker.current = null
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
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {facingMode: 'user', width: 320, height: 240, frameRate: {ideal: 12}}, audio: false
      })
      if (token !== generation.current) { stream.getTracks().forEach(t => t.stop()); return }
      media.current = stream
      const el = video.current
      if (!el) throw new Error('video unavailable')
      el.srcObject = stream; await el.play()
      if (token !== generation.current) return
      const visionPath = new URL(assetUrl('/vision'), location.href).href
      const modelPath = new URL(assetUrl('/vision/hand_landmarker.task'), location.href).href
      let useWorker = false
      // Run inference off the UI thread when the browser supports it.
      if (typeof Worker !== 'undefined' && typeof createImageBitmap !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
        try {
          const w = new Worker(new URL('./hand.worker.ts', import.meta.url))
          worker.current = w
          await new Promise<void>((resolve, reject) => {
            const timeout = window.setTimeout(() => reject(new Error('worker timeout')), 60000)
            cancelInit.current = () => { clearTimeout(timeout); reject(new Error('cancelled')) }
            w.onmessage = ({data}: MessageEvent<HandResponse>) => {
              if (data.type === 'ready') { clearTimeout(timeout); resolve() }
              else if (data.type === 'error') { clearTimeout(timeout); reject(new Error(data.message)) }
            }
            w.onerror = () => { clearTimeout(timeout); reject(new Error('worker unavailable')) }
            w.postMessage({type: 'init', visionPath, modelPath} satisfies HandRequest)
          })
          cancelInit.current = null
          useWorker = true
        } catch {
          cancelInit.current = null
          worker.current?.terminate(); worker.current = null
        }
      }
      if (token !== generation.current) return
      if (!useWorker) {
        const { FilesetResolver, HandLandmarker: Landmarker } = await import('@mediapipe/tasks-vision')
        const files = await FilesetResolver.forVisionTasks(visionPath)
        const model = await Landmarker.createFromOptions(files, {
          baseOptions: {modelAssetPath: modelPath, delegate: 'CPU'},
          runningMode: 'VIDEO', numHands: 1,
          minHandDetectionConfidence: .55, minTrackingConfidence: .55,
        })
        if (token !== generation.current) { model.close(); return }
        detector.current = model
      }
      let lastTime = -1, lastRun = 0, busy = false
      let candidate: Gesture | null = null, count = 0
      const accept = (gesture: Gesture | null) => {
        if (gesture && gesture === candidate) count++
        else { candidate = gesture; count = gesture ? 1 : 0 }
        if (candidate && count === 3) callback.current(candidate)
      }
      const fail = () => {
        if (token !== generation.current) return
        stop(); setStatus('error'); setError('手势识别无法运行，请使用下方按钮。')
      }
      if (useWorker && worker.current) {
        worker.current.onmessage = ({data}: MessageEvent<HandResponse>) => {
          busy = false
          if (data.type === 'result') accept(data.gesture)
          else if (data.type === 'error') fail()
        }
        worker.current.onerror = fail
      }
      setStatus('active')
      const tick = (now: number) => {
        if (token !== generation.current) return
        if (!busy && now - lastRun > 160 && el.readyState >= 2 && el.currentTime !== lastTime) {
          lastRun = now; lastTime = el.currentTime
          if (useWorker && worker.current) {
            busy = true
            void createImageBitmap(el).then(bitmap => {
              if (token !== generation.current || !worker.current) { bitmap.close(); return }
              worker.current.postMessage({type: 'frame', bitmap, timestamp: now} satisfies HandRequest, [bitmap])
            }).catch(fail)
          } else {
            try {
              const result = detector.current!.detectForVideo(el, now)
              accept(result.landmarks[0] ? classify(result.landmarks[0]) : null)
            } catch { fail(); return }
          }
        }
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    } catch {
      if (token !== generation.current) return
      stop(); setStatus('error'); setError('摄像头或手势模型不可用，请检查权限，或使用下方按钮。')
    }
  }
  return {video, status, error, start, stop}
}

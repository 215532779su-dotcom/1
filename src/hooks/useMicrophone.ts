import { useCallback, useEffect, useRef, useState } from 'react'

export function useMicrophone(onBlow: () => void) {
  const [status, setStatus] = useState<'idle'|'starting'|'listening'|'error'>('idle')
  const [level, setLevel] = useState(0)
  const [error, setError] = useState('')
  const stream = useRef<MediaStream | null>(null)
  const audio = useRef<AudioContext | null>(null)
  const frame = useRef(0), generation = useRef(0)
  const callback = useRef(onBlow); callback.current = onBlow
  const stop = useCallback(() => {
    generation.current++
    cancelAnimationFrame(frame.current)
    stream.current?.getTracks().forEach(t => t.stop()); stream.current = null
    if (audio.current) { void audio.current.close().catch(() => {}); audio.current = null }
    setLevel(0); setStatus('idle')
  }, [])
  useEffect(() => () => { stop() }, [stop])
  const start = async () => {
    stop(); const token = generation.current
    setError(''); setStatus('starting')
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('请使用 HTTPS 或 localhost 打开网页。')
      const media = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}})
      if (token !== generation.current) { media.getTracks().forEach(t => t.stop()); return }
      stream.current = media
      const ctx = new AudioContext(); audio.current = ctx
      await ctx.resume()
      if (token !== generation.current) return
      const analyser = ctx.createAnalyser(); analyser.fftSize = 1024
      ctx.createMediaStreamSource(media).connect(analyser)
      const wave = new Float32Array(analyser.fftSize), spectrum = new Uint8Array(analyser.frequencyBinCount)
      const startTime = performance.now()
      let baseline = 0, hold = 0, previous = startTime, lastPaint = 0
      setStatus('listening')
      const tick = (now: number) => {
        const dt = Math.min(now - previous, 60); previous = now
        analyser.getFloatTimeDomainData(wave); analyser.getByteFrequencyData(spectrum)
        const rms = Math.sqrt(wave.reduce((a, b) => a + b*b, 0) / wave.length)
        let high = 0, total = 0
        for (let i = 2; i < spectrum.length; i++) { const v = spectrum[i] ** 2; total += v; if (i > 35) high += v }
        if (now - startTime < 850) baseline = Math.max(baseline, rms * .85)
        else {
          const threshold = Math.max(.025, baseline * 2.8)
          const isAir = rms > threshold && high / Math.max(total, 1) > .22
          hold = isAir ? hold + dt : Math.max(0, hold - dt * 1.7)
          if (hold > 650) { stop(); callback.current(); return }
        }
        if (now - lastPaint > 100) {
          lastPaint = now
          setLevel(Math.round(Math.min(1, hold / 650) * 10) / 10)
        }
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    } catch (e) {
      if (token !== generation.current) return
      stop(); setStatus('error')
      setError(e instanceof Error && e.message.includes('localhost') ? e.message : '无法使用麦克风，请检查权限或直接点击吹灭。')
    }
  }
  return { status, level, error, start, stop }
}

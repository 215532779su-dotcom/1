import { useCallback, useEffect, useRef, useState } from 'react'

// Melody based on Mildred J. Hill, Good Morning to All, Song Stories
// for the Kindergarten (1893). Synthesized locally, no recording used.
const melody: [number, number][] = [
  [60,.75],[60,.25],[62,1],[60,1],[65,1],[64,2],
  [60,.75],[60,.25],[62,1],[60,1],[67,1],[65,2],
  [60,.75],[60,.25],[72,1],[69,1],[65,1],[64,1],[62,1],
  [70,.75],[70,.25],[69,1],[65,1],[67,1],[65,2],
]

export function useBirthdayAudio() {
  const context = useRef<AudioContext | null>(null)
  const bus = useRef<GainNode | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(.35)
  const volumeRef = useRef(volume); volumeRef.current = volume
  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    if (bus.current) { bus.current.disconnect(); bus.current = null }
  }, [])
  const unlock = useCallback(() => {
    try {
      if (!context.current || context.current.state === 'closed') context.current = new AudioContext()
      void context.current.resume().catch(() => {})
    } catch { /* Audio is optional. */ }
  }, [])
  useEffect(() => {
    if (bus.current && context.current) bus.current.gain.setTargetAtTime(volume * .32, context.current.currentTime, .05)
  }, [volume])
  const play = useCallback(() => {
    const ctx = context.current
    if (!ctx) return
    stop()
    const gain = ctx.createGain(); gain.gain.value = volumeRef.current * .32
    gain.connect(ctx.destination); bus.current = gain
    const phrase = () => {
      if (!bus.current) return
      let t = ctx.currentTime + .08
      const beat = .48
      melody.forEach(([note, length]) => {
        const osc = ctx.createOscillator(), env = ctx.createGain()
        osc.type = 'sine'; osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12)
        env.gain.setValueAtTime(0, t)
        env.gain.linearRampToValueAtTime(.8, t + .025)
        env.gain.exponentialRampToValueAtTime(.001, t + length * beat * .92)
        osc.connect(env); env.connect(gain); osc.start(t); osc.stop(t + length * beat)
        osc.onended = () => { osc.disconnect(); env.disconnect() }
        t += length * beat
      })
      timer.current = setTimeout(phrase, (t - ctx.currentTime + 1.8) * 1000)
    }
    phrase()
  }, [stop])
  useEffect(() => () => { stop(); void context.current?.close().catch(() => {}); context.current = null }, [stop])
  return { enabled, setEnabled, volume, setVolume, unlock, play, stop }
}

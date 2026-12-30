import type { NormalizedLandmark } from '@mediapipe/tasks-vision'

export type Gesture = 'spread' | 'heart'
export function classify(points: NormalizedLandmark[]): Gesture | null {
  const distance = (a: number, b: number) => Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y)
  const extended = [8,12,16,20].filter(t => distance(t, 0) > distance(t - 2, 0) * 1.16).length
  return extended >= 3 ? 'spread' : extended <= 1 ? 'heart' : null
}

export type HandRequest =
  | { type: 'init'; visionPath: string; modelPath: string }
  | { type: 'frame'; bitmap: ImageBitmap; timestamp: number }
export type HandResponse =
  | { type: 'ready' }
  | { type: 'result'; gesture: Gesture | null }
  | { type: 'error'; message: string }

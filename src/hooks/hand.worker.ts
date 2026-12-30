import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { classify, type HandRequest, type HandResponse } from './handProtocol'

let model: HandLandmarker | undefined
const scope = self as unknown as {
  onmessage: (event: MessageEvent<HandRequest>) => void
  postMessage: (message: HandResponse) => void
}
scope.onmessage = async ({ data }) => {
  if (data.type === 'init') {
    try {
      const files = await FilesetResolver.forVisionTasks(data.visionPath)
      model = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: data.modelPath, delegate: 'CPU' },
        runningMode: 'VIDEO', numHands: 1,
        minHandDetectionConfidence: .55, minTrackingConfidence: .55,
      })
      scope.postMessage({ type: 'ready' })
    } catch {
      scope.postMessage({ type: 'error', message: 'Worker initialization failed' })
    }
  } else {
    try {
      const result = model?.detectForVideo(data.bitmap, data.timestamp)
      scope.postMessage({ type: 'result', gesture: result?.landmarks[0] ? classify(result.landmarks[0]) : null })
    } catch {
      scope.postMessage({ type: 'error', message: 'Worker detection failed' })
    } finally {
      data.bitmap.close()
    }
  }
}

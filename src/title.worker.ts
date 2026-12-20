import { createTitleScene, type Size } from './title-scene'
type Message = { canvas: OffscreenCanvas } | Size | number | 'dispose'
let scene: ReturnType<typeof createTitleScene>
// All frames are sampled from the page timeline, including after a tab resumes.
self.onmessage = ({ data }: MessageEvent<Message>) => {
  if (data === 'dispose') {
    scene?.dispose()
    self.close()
  } else if (typeof data === 'number') {
    scene?.draw(data)
    self.postMessage('painted')
  } else if ('canvas' in data) {
    scene = createTitleScene(data.canvas)
    self.postMessage(scene ? 'ready' : 'unsupported')
  } else scene?.resize(data)
}

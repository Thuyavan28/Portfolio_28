import { gsap } from 'gsap'
import type { createTitleScene, Size } from './title-scene'
type Scene = NonNullable<ReturnType<typeof createTitleScene>>

// Keep only one frame in flight. Slow GPUs sample the latest state instead of replaying a backlog.
function threaded(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Scene | undefined> {
  return new Promise((resolve) => {
    const offscreen = canvas.transferControlToOffscreen()
    const worker = new Worker(new URL('./title.worker.ts', import.meta.url), { type: 'module' })
    let pending = false,
      ready = false
    const stop = () => {
      clearTimeout(limit)
      worker.terminate()
      resolve(undefined)
    }
    const limit = window.setTimeout(stop, 3200)
    signal.addEventListener('abort', stop, { once: true })
    worker.onerror = (event) => {
      if (!ready) event.preventDefault()
      stop()
    }
    worker.onmessage = ({ data }) => {
      if (data === 'painted') {
        pending = false
        return
      }
      if (data !== 'ready') {
        stop()
        return
      }
      ready = true
      clearTimeout(limit)
      signal.removeEventListener('abort', stop)
      resolve({
        resize(size: Size) {
          worker.postMessage(size)
        },
        draw(t: number) {
          if (pending) return
          pending = true
          worker.postMessage(t)
        },
        dispose() {
          worker.postMessage('dispose')
          window.setTimeout(() => worker.terminate(), 400)
        },
      })
    }
    worker.postMessage({ canvas: offscreen }, [offscreen])
  })
}
export async function playIntro(el: HTMLElement, done: () => void, signal: AbortSignal) {
  const surface = el.querySelector<HTMLElement>('.type')!
  const canvas = document.createElement('canvas')
  let scene: Scene | undefined
  const tl = gsap.timeline({ paused: true, onComplete: done })
  tl.fromTo(
    el.querySelector('.intro-progress'),
    { scaleX: 0 },
    { scaleX: 1, duration: 10, ease: 'none' },
    0,
  )
  tl.fromTo(
    '.point',
    { y: '-42vh', scale: 0.43 },
    { y: 0, scale: 1, duration: 1.1, ease: 'power2.inOut' },
    0,
  )
    .to('.point', { scale: 1.8, duration: 0.19, yoyo: true, repeat: 1 }, 1.05)
    .fromTo(
      '.aura',
      { scale: 0.16, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.3, ease: 'power2.out' },
      0.85,
    )
    .to('.point', { opacity: 0, scale: 0.05, duration: 0.4 }, 1.63)
    .fromTo('.subtitle', { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: 0.5 }, 8.44)
    .to(surface, { scale: 1.06, opacity: 0, duration: 0.53, ease: 'power2.in' }, 9.28)
    .to(el, { opacity: 0, duration: 0.55, ease: 'sine.inOut' }, 9.45)
  // Start the light immediately, while Three.js prepares the meshes off the main thread.
  tl.addPause(1.47).play()
  signal.addEventListener(
    'abort',
    () => {
      tl.kill()
    },
    { once: true },
  )
  if ('transferControlToOffscreen' in canvas && typeof Worker !== 'undefined') {
    scene = await threaded(canvas, signal).catch(() => undefined)
  } else {
    const { createTitleScene } = await import('./title-scene')
    if (!signal.aborted) scene = createTitleScene(canvas)
  }
  if (signal.aborted) {
    scene?.dispose()
    return
  }
  tl.removePause(1.47)
  let resize = () => {}

  if (scene) {
    surface.append(canvas)
    resize = () => {
      const w = innerWidth,
        h = innerHeight
      scene.resize({ w, h, ratio: devicePixelRatio })
      el.style.setProperty('--title-width', Math.min(w * 0.83, h * 1.85, 1590) + 'px')
    }
    resize()
    window.addEventListener('resize', resize)
    tl.eventCallback('onUpdate', () => {
      if (tl.time() > 1.4) scene.draw(tl.time())
    })
  } else {
    const word = document.createElement('div')
    word.className = 'flat-title'
    word.innerHTML = [...'THUYAVAN '].map((c) => `<span>${c}</span>`).join('')
    surface.append(word)
    Array.from(word.children).forEach((letter, i) => {
      tl.from(
        letter,
        {
          rotationY: 95,
          rotationX: 55,
          x: (4 - i) * 22,
          y: -65,
          scale: 0.1,
          duration: 1,
          ease: 'power3.out',
        },
        i ? 2.8 + i * 0.1 : 1.5,
      )
        .to(letter, { rotationX: -90, duration: 0.32, ease: 'power2.in' }, 6.5 + i * 0.16)
        .set(letter, { textContent: 'PORTFOLIO'[i], rotationX: 90 }, 6.82 + i * 0.16)
        .to(letter, { rotationX: 0, duration: 0.36 }, 6.82 + i * 0.16)
    })
  }
  const visibility = () => tl.paused(document.hidden)
  document.addEventListener('visibilitychange', visibility)
  visibility()
  return () => {
    tl.kill()
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', visibility)
    scene?.dispose()
  }
}

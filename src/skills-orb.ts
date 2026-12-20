import { icon } from './icons'
// Orbital skills canvas visualization
interface SkillNode {
  label: string
  abbr: string
  angle: number
  orbit: number
  color: string
  imgUrl: string
  image?: HTMLImageElement
}

const SKILLS: SkillNode[] = [
  {
    label: 'JavaScript',
    abbr: 'JS',
    angle: 0,
    orbit: 0,
    color: '#F7DF1E',
    imgUrl: '/icons/javascript.svg',
  },
  { label: 'React.js', abbr: 'Re', angle: 0, orbit: 1, color: '#61DAFB', imgUrl: '/icons/react.svg' },
  { label: 'Node.js', abbr: 'No', angle: 45, orbit: 1, color: '#339933', imgUrl: '/icons/nodejs.svg' },
  { label: 'HTML5', abbr: 'HT', angle: 90, orbit: 1, color: '#E34F26', imgUrl: '/icons/html5.svg' },
  { label: 'CSS3', abbr: 'CS', angle: 135, orbit: 1, color: '#1572B6', imgUrl: '/icons/css3.svg' },
  {
    label: 'MongoDB',
    abbr: 'Mg',
    angle: 180,
    orbit: 1,
    color: '#47A248',
    imgUrl: '/icons/mongodb.svg',
  },
  {
    label: 'Express',
    abbr: 'Ex',
    angle: 225,
    orbit: 1,
    color: '#ffffff',
    imgUrl: '/icons/express.svg',
  },
  { label: 'Python', abbr: 'Py', angle: 270, orbit: 1, color: '#3776AB', imgUrl: '/icons/python.svg' },
  { label: 'MySQL', abbr: 'Sq', angle: 315, orbit: 1, color: '#4479A1', imgUrl: '/icons/mysql.svg' },
  { label: 'C', abbr: 'C', angle: 20, orbit: 2, color: '#A8B9CC', imgUrl: '/icons/c.svg' },
  { label: 'Java', abbr: 'Ja', angle: 80, orbit: 2, color: '#007396', imgUrl: '/icons/java.svg' },
  {
    label: 'Tailwind',
    abbr: 'Tw',
    angle: 150,
    orbit: 2,
    color: '#06B6D4',
    imgUrl: '/icons/tailwindcss.svg',
  },
  {
    label: 'TypeScript',
    abbr: 'Ts',
    angle: 220,
    orbit: 2,
    color: '#3178C6',
    imgUrl: '/icons/typescript.svg',
  },
  { label: 'Git', abbr: 'Gt', angle: 290, orbit: 2, color: '#F05032', imgUrl: '/icons/git.svg' },
  { label: 'Linux', abbr: 'Lx', angle: 350, orbit: 2, color: '#FCC624', imgUrl: '/icons/linux.svg' },
]

// Preload images
SKILLS.forEach((skill) => {
  const img = new Image()
  skill.image = img
})

const RADII = [0, 100, 180]
const SPEEDS = [0, 0.0004, 0.00025]

export function initSkillsOrb(canvas: HTMLCanvasElement, reduce: MediaQueryList) {
  const ctx = canvas.getContext('2d')!
  let scale = 1,
    W = 0,
    H = 0,
    cx = 0,
    cy = 0
  const angles = SKILLS.map((s) => ((s.angle - (s.orbit === 2 ? 223 : 3)) * Math.PI) / 180)
  let hoveredIdx = -1,
    visible = false
  let raf = 0

  const stamps = new Set<number>()
  const atlas = document.createElement('canvas')
  const off = atlas.getContext('2d', { willReadFrequently: true })!
  let cell = 0
  let pixelRatio = 1
  function resize() {
    const rect = canvas.parentElement!.getBoundingClientRect()

    if (rect.width < 50 || rect.height < 12) return
    W = rect.width
    H = rect.height
    scale = Math.min(1.25, (W - 48) / 400, (H - 8) / 413)
    const dpr = Math.min(devicePixelRatio, 1.5)
    pixelRatio = dpr
    stamps.clear()
    cell = 2 * Math.ceil((38 * scale + 27) * dpr)
    atlas.width = atlas.height = cell * 4
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cx = W / 2
    cy = H / 2 - 7 * scale
    draw()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas.parentElement!)

  function getPos(i: number) {
    const s = SKILLS[i]
    const r = RADII[s.orbit] * scale
    return { x: cx + Math.cos(angles[i]) * r, y: cy + Math.sin(angles[i]) * r }
  }

  // Ring blur, type and the SVG only need to be painted once per size.
  function drawNode(i: number, hovered: boolean) {
    const pos = getPos(i)
    if (hovered) {
      paintNode(ctx, i, true, pos)
      return
    }
    const left = (i % 4) * cell,
      top = Math.floor(i / 4) * cell
    const side = cell / pixelRatio
    if (!stamps.has(i)) cacheIcon(i)
    ctx.drawImage(
      atlas,
      left,
      top,
      cell,
      cell,
      Math.round(pos.x * pixelRatio) / pixelRatio - side / 2,
      Math.round(pos.y * pixelRatio) / pixelRatio - side / 2,
      side,
      side,
    )
  }
  function cacheIcon(i: number) {
    if (!cell) return
    const left = (i % 4) * cell,
      top = Math.floor(i / 4) * cell
    const radius = cell / (2 * pixelRatio)
    off.setTransform(pixelRatio, 0, 0, pixelRatio, left, top)
    off.clearRect(0, 0, radius * 2, radius * 2)
    paintNode(off, i, false, { x: radius, y: radius })
    stamps.add(i)
  }
  function paintNode(
    ctx: CanvasRenderingContext2D,
    i: number,
    hovered: boolean,
    pos: { x: number; y: number },
  ) {
    const s = SKILLS[i]
    const radius = (s.orbit === 0 ? 32 : hovered ? 22 : 18) * scale
    ctx.save()
    // outer glow
    ctx.shadowBlur = hovered ? 30 : 16
    ctx.shadowColor = s.color
    // ring
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, radius + 4, 0, Math.PI * 2)
    ctx.strokeStyle = s.color
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.4
    ctx.stroke()
    // fill
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#0a0a12'
    ctx.globalAlpha = 1
    ctx.fill()
    ctx.strokeStyle = s.color
    ctx.lineWidth = hovered ? 2 : 1.5
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0
    if (s.image && s.image.complete && s.image.naturalWidth) {
      const imgSize = radius * 1.2
      // Draw a white background for Express/dark images if needed
      if (s.label === 'Express' || s.label === 'Next.js') {
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, imgSize / 2 + 2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.drawImage(s.image, pos.x - imgSize / 2, pos.y - imgSize / 2, imgSize, imgSize)
    }

    // label below (orbit 1+2)
    if (s.orbit > 0) {
      ctx.font = `${Math.max(9, (hovered ? 12 : 10) * scale)}px Manrope,sans-serif`
      ctx.fillStyle = hovered ? '#ffffff' : '#8189a5'
      ctx.textAlign = 'center'
      ctx.fillText(s.label, pos.x, pos.y + radius + 18 * scale)
    }
    ctx.restore()
  }

  function drawOrbit(r: number) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r * scale, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(0,240,255,0.08)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 8])
    ctx.stroke()
    ctx.restore()
  }

  function drawSpoke(i: number) {
    const s = SKILLS[i]
    if (s.orbit === 0) return
    const pos = getPos(i)
    ctx.save()
    ctx.globalAlpha = 0.15
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(pos.x, pos.y)
    ctx.strokeStyle = s.color
    ctx.lineWidth = 0.5
    ctx.stroke()
    ctx.restore()
  }

  function draw() {
    if (!visible) return
    ctx.clearRect(0, 0, W, H)
    RADII.slice(1).forEach(drawOrbit)
    SKILLS.forEach((_, i) => drawSpoke(i))
    SKILLS.forEach((_, i) => drawNode(i, i === hoveredIdx))
  }
  const root = canvas.closest('#app')!
  const section = canvas.closest('section')!
  const pause = section.querySelector<HTMLButtonElement>('#pause-orbit')!
  let last = 0,
    paused = false
  function tick(now: number) {
    if (
      !last ||
      (!root.classList.contains('light-scroll') &&
        now - last >= (root.classList.contains('travelling') ? 50 : 32))
    ) {
      const delta = last ? Math.min(now - last, 70) : 0
      last = now
      if (hoveredIdx < 0) {
        SKILLS.forEach((s, i) => (angles[i] += SPEEDS[s.orbit] * delta * (s.orbit === 2 ? -1 : 1)))
        draw()
      }
    }
    raf = requestAnimationFrame(tick)
  }
  function run() {
    cancelAnimationFrame(raf)
    last = 0
    const active =
      !document.body.classList.contains('still') &&
      !document.querySelector('dialog[open],.intro') &&
      visible &&
      !document.hidden &&
      !reduce.matches &&
      !paused
    section.classList.toggle('running', active)
    if (active) raf = requestAnimationFrame(tick)
    else draw()
  }
  const state = new MutationObserver(run)
  state.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  document
    .querySelectorAll('dialog')
    .forEach((el) => state.observe(el, { attributes: true, attributeFilter: ['open'] }))
  pause.onclick = () => {
    paused = !paused
    pause.innerHTML = paused ? icon('Play') + ' Resume motion' : icon('Pause') + ' Pause motion'
    section.classList.toggle('paused', paused)
    run()
  }
  const events = new AbortController(),
    signal = events.signal
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      run()
    },
    { rootMargin: '125px' },
  )
  io.observe(canvas)
  const warmup = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      warmup.disconnect()
      SKILLS.forEach((s) => {
        if (s.image && !s.image.src) {
          s.image.decoding = 'async'
          s.image.src = s.imgUrl
        }
      })
    },
    { rootMargin: '1150px 0px' },
  )
  warmup.observe(section)
  SKILLS.forEach((s, i) =>
    s.image?.addEventListener(
      'load',
      () => {
        cacheIcon(i)
        if (
          !section.classList.contains('running') ||
          hoveredIdx >= 0 ||
          root.classList.contains('light-scroll')
        )
          draw()
      },
      { signal },
    ),
  )
  document.fonts.ready.then(() => {
    if (!signal.aborted) {
      stamps.clear()
      draw()
    }
  })
  document.addEventListener('visibilitychange', run, { signal })
  reduce.addEventListener('change', run, { signal })
  canvas.addEventListener(
    'pointermove',
    (e) => {
      const next = SKILLS.findIndex((_, i) => {
        const p = getPos(i)
        return Math.hypot(e.offsetX - p.x, e.offsetY - p.y) < 24 * scale
      })
      if (next !== hoveredIdx) {
        hoveredIdx = next
        draw()
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      hoveredIdx = -1
      draw()
    },
    { signal },
  )
  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    warmup.disconnect()
    state.disconnect()
    ro.disconnect()
    events.abort()
  }
}

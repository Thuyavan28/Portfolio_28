import './style.css'
import './exhibition.css'
import './responsive.css'
import './orbit.css'
import './scenery.css'
import './environment.css'
import './intro.css'
import './transitions.css'
import './chapters.css'
import './continuity.css'
import './headings.css'
import { initSkillsOrb } from './skills-orb'
import { HTML } from './content'
import { icon } from './icons'
import { all, one, initInteractions } from './interactions'
import type { Effects } from './motion'
const app = one('#app')

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const events = new AbortController()
let paused = reduce.matches
let effects: Effects | undefined, stopIntro: (() => void) | undefined
let version = 0
function unmount() {
  version++
  effects?.destroy()
  effects = undefined
}
function update() {
  document.body.classList.toggle('still', paused)
  all('.pause').forEach(
    (el) => (el.innerHTML = paused ? icon('Play') + ' Resume motion' : icon('Pause') + ' Pause motion'),
  )
  all('.replay').forEach((el) => (el.hidden = paused))
}
function mount(enter = false) {
  if (paused || effects || events.signal.aborted) return
  const id = ++version
  if (enter) document.body.classList.add('arriving')
  import('./motion')
    .then(({ startMotion }) => {
      if (id === version) effects = startMotion(enter)
    })
    .catch((err) => {
      console.warn('Static mode', err)
      paused = true
      update()
      document.body.classList.remove('arriving')
    })
}
function setMotion(stop: boolean) {
  setup()
  const section = all('main>section').findLast(
    (el) => el.getBoundingClientRect().top <= innerHeight * 0.4,
  )
  const position = section?.getBoundingClientRect()
  paused = stop
  if (stop) {
    stopIntro?.()
    unmount()
    document.body.classList.remove('arriving')
  }
  update()
  if (!stop) mount()
  if (position && section) {
    const frac = position.top < 0 ? position.top / position.height : 0
    const now = section.getBoundingClientRect()
    scrollBy(0, now.top - (frac ? frac * now.height : position.top))
  }
}
function intro() {
  if (reduce.matches || stopIntro) return
  unmount()
  document.body.classList.add('arriving')
  const opening = new AbortController()
  const el = document.createElement('div')
  const prepare = window.setTimeout(() => {
    // A native project dialog would otherwise cover the intro during a reload.
    if (!location.hash.includes('/')) setup()
    import('./motion').catch(() => {})
  }, 2200)
  el.className = 'intro'
  el.innerHTML = `<div class="aura"></div><div class="point"></div><div class="type"><p class="subtitle">Full Stack Developer</p></div>
    <div class="intro-progress" aria-hidden="true"></div><button>Skip intro ${icon('ArrowUpRight')}</button>`
  const previous = document.activeElement as HTMLElement
  document.body.append(el)
  app.inert = true
  const button = el.querySelector('button')!
  let kill: (() => void) | undefined
  function escape(e: KeyboardEvent) {
    if (e.key === 'Escape') finish()
  }
  function finish() {
    if (!el.isConnected) return
    clearTimeout(limit)
    clearTimeout(prepare)
    opening.abort()
    kill?.()
    el.remove()
    app.inert = false
    setup()
    positionAfterIntro()
    window.dispatchEvent(new Event('intro-end'))
    window.removeEventListener('keydown', escape)
    stopIntro = undefined
    previous?.focus({ preventScroll: true })
    mount(true)
  }
  const limit = setTimeout(finish, 14500)
  stopIntro = finish
  button.onclick = finish
  window.addEventListener('keydown', escape)
  if (previous !== document.body) button.focus({ preventScroll: true })
  import('./intro')
    .then(async ({ playIntro }) => {
      if (el.isConnected) kill = await playIntro(el, finish, opening.signal)
    })
    .catch(finish)
}
const requested = location.hash === '#intro'
function shouldIntroduce() {
  if (paused) return false
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  // A refresh always replays the title, even on a previously skipped preview.
  if (requested || navigation?.type === 'reload') return true
  return (
    (!location.hash || location.hash === '#hero') &&
    new URLSearchParams(location.search).get('intro') !== 'skip'
  )
}

function positionAfterIntro() {
  const target = location.hash.slice(1) || 'hero'
  if (target.includes('/')) return // Detail dialogs restore their own focus.
  document.getElementById(target)?.scrollIntoView({ behavior: 'instant', block: 'start' })
}
if (requested) history.replaceState(null, '', '#hero')

function setup() {
  if (app.childElementCount || events.signal.aborted) return
  app.innerHTML = HTML
  update()
  initInteractions(events.signal, () => effects)
  const stopOrbit = initSkillsOrb(one<HTMLCanvasElement>('#skills-canvas'), reduce)
  events.signal.addEventListener('abort', stopOrbit, { once: true })
  all('.replay').forEach(
    (el) =>
      (el.onclick = () => {
        if (one<HTMLDialogElement>('#index').open) {
          one<HTMLDialogElement>('#index').close()
          one('.menu').setAttribute('aria-expanded', 'false')
        }
        if (location.hash !== '#hero') history.replaceState(null, '', '#hero')
        scrollTo({ top: 0, behavior: 'instant' })
        intro()
      }),
  )
  all('.pause').forEach((el) => (el.onclick = () => setMotion(!paused)))
}
if (shouldIntroduce()) intro()
else {
  setup()
  mount()
}
reduce.onchange = () => setMotion(reduce.matches)
window.addEventListener(
  'hashchange',
  () => {
    if (location.hash !== '#intro' || paused) return
    one<HTMLButtonElement>('.replay')?.click()
  },
  { signal: events.signal },
)
if (!stopIntro && location.hash && location.hash !== '#hero')
  requestAnimationFrame(() =>
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }),
  )
function dispose() {
  events.abort()
  stopIntro?.()
  unmount()
  reduce.onchange = null
}
window.addEventListener(
  'pagehide',
  (e) => {
    if (!e.persisted) dispose()
  },
  { signal: events.signal },
)
if (import.meta.hot) import.meta.hot.dispose(dispose)

import { awards, awardDetail, chapters, email } from './content'
import { icon } from './icons'
import {
  appLabel,
  projects,
  projectDetail,
  phones,
  availableWeb,
  webFeature,
  thumbnails,
} from './projects'
import { toolbox, skillDetail } from './system'
import type { Effects } from './motion'

export const one = <E extends HTMLElement = HTMLElement>(key: string, scope: ParentNode = document) =>
  scope.querySelector<E>(key)!
export const all = <E extends HTMLElement = HTMLElement>(key: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<E>(key))
let selected = -1
let onlyFlutter = false
export function phoneList() {
  return onlyFlutter ? phones.slice(1) : phones
}
export function selectApp(index: number, force = false) {
  const list = phoneList()
  index = Math.max(0, Math.min(list.length - 1, index))
  if (index === selected && !force) return
  selected = index
  const realIndex = phones.indexOf(list[index])
  one('.app-label').innerHTML = appLabel(realIndex)
  all('.app-phone').forEach((el, i) => {
    const pos = list.indexOf(phones[i])
    el.hidden = pos === -1
    const slot = ((pos - index + list.length + 1) % list.length) - 1
    const delta = slot > 2 ? slot - list.length : slot
    el.style.setProperty('--slot', String(delta))
    el.style.setProperty('--depth', String(Math.abs(delta)))
    el.classList.toggle('center', delta === 0)
    el.classList.toggle('spare', onlyFlutter && delta === 2)
    el.setAttribute('aria-label', (delta === 0 ? 'Open ' : 'Select ') + phones[i].name)
    el.style.zIndex = String(5 - Math.abs(delta))
    el.tabIndex = delta === 0 ? 0 : -1
  })
  all('[data-app]').forEach((el, i) => {
    el.hidden = onlyFlutter && i === 0
    el.setAttribute('aria-pressed', String(i === realIndex))
  })
}
export function initInteractions(signal: AbortSignal, get: () => Effects | undefined) {
  const index = one<HTMLDialogElement>('#index'),
    detail = one<HTMLDialogElement>('#detail')
  const menu = one('.menu'),
    body = one('.body', detail)
  const on = (el: EventTarget, type: string, fn: EventListener) =>
    el.addEventListener(type, fn, { signal })
  const currentTime = () =>
    all('time').forEach(
      (el) =>
        (el.textContent = new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short',
        })),
    )
  currentTime()
  const timer = setInterval(currentTime, 30000)
  signal.addEventListener('abort', () => clearInterval(timer))
  onlyFlutter = false
  selectApp(0, true)
  const root = one('#app'),
    mast = one('.mast'),
    meter = one('.meter')
  const sections = chapters.map(([id]) => one('#' + id)),
    jobs = all('.job'),
    roles = all('.reel a')
  const links = all('nav a,.quick a')
  let chapter = -1,
    job = -1,
    total = 1,
    isSolid = false
  let starts: number[] = [],
    jobStarts: number[] = []
  const nativeProgress = CSS.supports('animation-timeline: scroll()')
  let filterId = 0
  const desktop = matchMedia('(min-width:741px) and (aspect-ratio > 4/5)')
  let appTop = 0,
    appHeight = 0,
    appStep = 0,
    manualY: number | undefined
  const apps = one('#flutter')
  // Only sample while scrolling. Count gaps in frames, not gaps between wheel events.
  // A delayed frame must not trigger the idle state while scroll events are still queued.
  let previousY = scrollY,
    previousTime = 0,
    sampleFrame = 0,
    lastFrame = 0,
    missed = 0,
    stable = 0
  function settle() {
    cancelAnimationFrame(sampleFrame)
    sampleFrame = lastFrame = missed = stable = 0
    root.classList.remove('travelling', 'light-scroll')
  }
  function sample(now: number) {
    const gap = now - lastFrame
    if (lastFrame && gap > 40) missed += gap > 76 ? 3 : 1
    else if (gap < 25) missed = Math.max(0, missed - 0.15)
    if (missed >= 3 && !root.classList.contains('light-scroll')) root.classList.add('light-scroll')
    stable = now - previousTime > 155 && (gap < 55 || now - previousTime > 420) ? stable + 1 : 0
    if (stable >= 2) return settle()
    lastFrame = now
    sampleFrame = requestAnimationFrame(sample)
  }
  function travel() {
    const now = performance.now()
    const distance = Math.abs(scrollY - previousY)
    if (!sampleFrame && distance > Math.max(5, Math.min(40, now - previousTime) * 0.5)) {
      root.classList.add('travelling')
      sampleFrame = requestAnimationFrame(sample)
    }
    previousTime = now
    previousY = scrollY
    track()
  }
  signal.addEventListener('abort', settle)
  function measure() {
    const y = scrollY,
      head = mast.offsetHeight + 3
    total = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    starts = sections.map((el) => el.getBoundingClientRect().top + y - head)
    jobStarts = jobs.map((el) => el.getBoundingClientRect().top + y - innerHeight * 0.5)
    appTop = apps.getBoundingClientRect().top + y
    appHeight = apps.offsetHeight
    track()
  }
  function track() {
    if (root.inert || signal.aborted) return
    const y = scrollY
    if (!nativeProgress) meter.style.transform = `scaleX(${y / total})`
    const solid = y > 75
    if (isSolid !== solid) {
      isSolid = solid
      mast.classList.toggle('solid', isSolid)
    }
    const i = Math.max(
      0,
      starts.findLastIndex((top) => top <= y),
    )
    if (i !== chapter) {
      chapter = i
      mast.classList.toggle('pale', [1, 3, 6].includes(i))
      links.forEach((a) => {
        if (a.getAttribute('href') === '#' + chapters[i][0]) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    // The gallery moves through the page with the wheel. Manual selection never relocates the page.
    if (
      appHeight &&
      desktop.matches &&
      get() &&
      !filterId &&
      y > appTop - innerHeight &&
      y < appTop + appHeight
    ) {
      const fraction = (y - appTop) / Math.min(innerHeight, appHeight)
      const step = Math.min(phones.length - 1, Math.max(0, Math.floor((fraction + 0.05) * 7)))
      if (step !== appStep && (manualY === undefined || Math.abs(y - manualY) > innerHeight * 0.18)) {
        manualY = undefined
        appStep = step
        if (step !== selected) {
          selectApp(step)
          get()?.label()
        }
      }
    }
    if (i === 2 || (i === 1 && y >= jobStarts[0])) {
      const n = Math.max(
        0,
        jobStarts.findLastIndex((top) => top <= y),
      )
      if (job !== n) {
        job = n
        roles.forEach((el, k) => {
          el.classList.toggle('current', k === n)
          if (k === n) el.setAttribute('aria-current', 'step')
          else el.removeAttribute('aria-current')
        })
      }
    }
  }
  const layout = new ResizeObserver(measure)
  for (const item of [mast, apps, ...sections, ...jobs]) layout.observe(item)
  signal.addEventListener('abort', () => layout.disconnect())
  on(window, 'intro-end', measure)
  on(window, 'resize', measure)
  window.addEventListener('scroll', travel, { signal, passive: true })
  requestAnimationFrame(measure)
  const observer = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      e.target.classList.toggle('active', e.isIntersecting)
    }),
  )
  all(
    '.job,.exhibit,#skills,#contact,#hero,#about,#flutter,#achievements,.project-strip,.viewport',
  ).forEach((e) => observer.observe(e))
  signal.addEventListener('abort', () => observer.disconnect())

  let preview = -1
  function peek(i: number) {
    if (i === preview) return
    preview = i
    one('.peek').innerHTML = `<img alt="" src="${chapters[i][2]}">`
    get()?.preview()
  }
  all('nav a').forEach((el, i) => {
    on(el, 'focus', () => peek(i))
    on(el, 'mouseenter', () => peek(i))
  })
  function showMenu() {
    index.showModal()
    index.scrollTop = 0
    menu.setAttribute('aria-expanded', 'true')
    peek(Math.max(0, chapter))
    get()?.menu(true)
  }
  function hideMenu(after?: () => void) {
    const finish = () => {
      index.close()
      menu.setAttribute('aria-expanded', 'false')
      after?.()
    }
    const effects = get()
    if (effects) effects.menu(false, finish)
    else finish()
  }
  on(index, 'cancel', (e) => {
    e.preventDefault()
    hideMenu()
  })
  on(menu, 'click', showMenu)
  on(one('.close', index), 'click', () => hideMenu())
  // Only anchor navigation gets smooth scrolling. The wheel, touch and history stay native.
  function smoothAnchor() {
    if (!get()) return
    const root = document.documentElement
    root.style.scrollBehavior = 'smooth'
    requestAnimationFrame(() => root.style.removeProperty('scroll-behavior'))
  }
  on(index, 'click', (e) => {
    const a = (e.target as Element).closest('nav a')
    if (!a) return
    e.preventDefault()
    hideMenu(() => {
      smoothAnchor()
      location.hash = a.getAttribute('href')!
    })
  })

  let origin: { el: HTMLElement; hash: string; top: number } | undefined
  function route() {
    const [kind, id] = location.hash.slice(1).split('/')
    const p = kind === 'project' ? projects.find((item) => item.id === id) : undefined
    const a = kind === 'award' ? awards.find((item) => item[0] === id) : undefined
    const image = kind === 'image' ? availableWeb(0).find((item) => item.id === id) : undefined
    detail.classList.toggle('lightbox', Boolean(image))
    if (!a && !p && !image) {
      if (detail.open) {
        detail.close()
        body.replaceChildren()
        // Native fragment navigation runs after popstate and can move focus to the section.
        const from = origin
        if (from && from.hash === location.hash) {
          requestAnimationFrame(() => {
            if (detail.open || !from.el.isConnected || from.hash !== location.hash) return
            scrollTo({ top: from.top, behavior: 'instant' })
            from.el.focus({ preventScroll: true })
          })
        }
      }
      return
    }
    if (image) {
      one('.kicker', detail).textContent = image.name
      const picture = new Image()
      picture.src = '/work/' + image.id + '.webp'
      picture.alt = image.alt
      picture.id = 'detail-title'
      body.replaceChildren(picture)
    } else {
      one('.kicker', detail).textContent = p ? 'Project file' : 'Recognition'
      body.innerHTML = p ? projectDetail(p) : awardDetail(a!)
    }
    if (!detail.open) detail.showModal()
    detail.scrollTop = 0
    one('.close', detail).focus({ preventScroll: true })
    if (!image) get()?.expand(origin?.el ?? null)
  }
  function show(kind: string, id: string, source: HTMLElement) {
    origin = { el: source, hash: location.hash, top: scrollY }
    history.pushState({ detail: true }, '', `#${kind}/${id}`)
    route()
  }
  function close() {
    if (history.state?.detail) history.back()
    else {
      const to = /^#(image|project)\//.test(location.hash) ? 'projects' : 'achievements'
      history.replaceState(null, '', '#' + to)
      route()
      one('#' + to).scrollIntoView()
    }
  }
  on(window, 'popstate', route)
  on(window, 'hashchange', () => {
    if (!detail.open && /#(award|project|image)\//.test(location.hash)) route()
  })
  on(detail, 'cancel', (e) => {
    e.preventDefault()
    close()
  })
  on(one('.close', detail), 'click', close)
  on(body, 'click', () => {
    if (detail.classList.contains('lightbox')) close()
  })
  on(document, 'keydown', (e) => {
    const k = e as KeyboardEvent
    const d = detail.open ? detail : index.open ? index : null
    if (!d || k.key !== 'Tab') return
    const items = all('a,button', d).filter((el) => el.getClientRects().length > 0)
    if (document.activeElement === items[k.shiftKey ? 0 : items.length - 1]) {
      k.preventDefault()
      items[k.shiftKey ? items.length - 1 : 0].focus()
    }
  })

  let stage = 0,
    webIndex = 0
  function showWeb(j: number, refresh = false) {
    const list = availableWeb(filterId)
    if (!list.length) return
    const next = (j + list.length) % list.length
    const direction = j < webIndex ? -1 : 1
    webIndex = next
    if (refresh) one('.thumbnails').innerHTML = thumbnails(list)
    const feature = one('.hero-work')
    feature.innerHTML = webFeature(list[next], next, list.length)
    const reel = one('.thumbnails')
    all('[data-web]').forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === next))
      if (i === next) {
        const left = el.offsetLeft
        if (left < reel.scrollLeft || left + el.offsetWidth > reel.scrollLeft + reel.clientWidth)
          reel.scrollTo({
            left: left + el.offsetWidth / 2 - reel.clientWidth / 2,
            behavior: get() ? 'smooth' : 'instant',
          })
      }
    })
    get()?.feature(direction)
  }
  function pickApp(next: number) {
    const count = phoneList().length
    next = (next + count) % count
    manualY = scrollY
    selectApp(next)
    get()?.label()
  }
  let swipe = false
  function gestures(selector: string, mobile: boolean) {
    const area = one(selector)
    let x = 0,
      y = 0
    area.addEventListener(
      'touchstart',
      (e) => {
        const p = (e as TouchEvent).touches[0]
        x = p.clientX
        y = p.clientY
        swipe = false
      },
      { signal, passive: true },
    )
    area.addEventListener(
      'touchend',
      (e) => {
        const p = (e as TouchEvent).changedTouches[0],
          dx = p.clientX - x
        if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(p.clientY - y)) {
          swipe = true
          const step = dx < 0 ? 1 : -1
          if (mobile) pickApp(selected + step)
          else showWeb(webIndex + step)
        }
      },
      { signal, passive: true },
    )
    on(area, 'pointerdown', () => (swipe = false))
  }
  gestures('.phones', true)
  gestures('.hero-work', false)
  on(document, 'click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('button,a')
    if (!el) return
    if (
      !e.defaultPrevented &&
      el.matches('a[href^="#"]') &&
      document.getElementById(el.getAttribute('href')!.slice(1))
    )
      smoothAnchor()
    const { project, award, filter, tech, step: dir, web, webStep, app } = el.dataset
    if (swipe && el.matches('.app-phone,.display')) {
      swipe = false
      return
    }
    if (el.dataset.image) show('image', el.dataset.image, el)
    if (web !== undefined) showWeb(+web)
    if (webStep) showWeb(webIndex + Number(webStep))
    if (app !== undefined) pickApp(Number(app) - (onlyFlutter ? 1 : 0))
    if (dir) pickApp(selected + Number(dir))
    if (el.matches('[href^="#project/"],[href^="#award/"]')) {
      const [kind, id] = el.getAttribute('href')!.slice(1).split('/')
      e.preventDefault()
      show(kind, id, el)
    }
    if (el.matches('.app-phone:not(.center)')) {
      pickApp(phoneList().findIndex((p) => p.id === project))
    } else if (project) show('project', project, el)
    if (el.dataset.proof !== undefined) {
      const archive = el.closest<HTMLElement>('.archive')!
      all('[data-proof]', archive).forEach((btn) =>
        btn.setAttribute('aria-pressed', String(el === btn)),
      )
      all<HTMLImageElement>('.photos img', archive).forEach((photo, i) => {
        const active = i === Number(el.dataset.proof)
        if (active && photo.dataset.src) {
          photo.src = photo.dataset.src
          delete photo.dataset.src
        }
        photo.classList.toggle('on', active)
        photo.setAttribute('aria-hidden', String(!active))
      })
    }
    if (award) show('award', award, el)
    if (filter !== undefined && +filter !== filterId) {
      filterId = +filter
      all('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
      const list = availableWeb(filterId)
      onlyFlutter = filterId === 3
      const displayMobile = [0, 2, 3].includes(filterId)
      one('.gallery').hidden = !list.length
      one('#flutter').hidden = !displayMobile
      one('#projects').classList.toggle('mobile-mode', !list.length)
      selectApp(0, true)
      showWeb(0, true)
      one('output').textContent = `${list.length + (displayMobile ? phoneList().length : 0)} projects`
      appStep = 0
      manualY = undefined
      requestAnimationFrame(measure)
    }
    if (el.dataset.stage !== undefined || tech !== undefined) {
      if (tech === undefined) {
        stage = Number(el.dataset.stage)
        all('[data-stage]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
        one('.toolbox').innerHTML = toolbox(stage)
      } else all('[data-tech]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)))
      one('.tech-note').innerHTML = skillDetail(stage, Number(tech || 0))
      get()?.note()
    }
  })
  route()
  const copy = one('#copy'),
    status = one('.mail small')
  let reset: number
  on(copy, 'click', async () => {
    clearTimeout(reset)
    try {
      await navigator.clipboard.writeText(email)
      status.textContent = 'Email copied'
      copy.innerHTML = icon('Check')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(one('.mail a').firstChild!)
      const s = getSelection()
      s?.removeAllRanges()
      s?.addRange(range)
      status.textContent = 'Email selected. Copy to clipboard.'
    }
    reset = window.setTimeout(() => {
      copy.innerHTML = icon('Copy')
      status.textContent = ''
    }, 2700)
  })
  signal.addEventListener('abort', () => {
    clearTimeout(reset)
    selected = -1
  })
}

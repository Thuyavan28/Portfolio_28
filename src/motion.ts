import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { all, one } from './interactions'
gsap.registerPlugin(Flip)
export type Effects = ReturnType<typeof startMotion>
export function startMotion(entrance: boolean) {
  const events = new AbortController()
  let nav: gsap.core.Timeline | undefined
  const hero = one('#hero')
  const root = one('#app')
  const ctx = gsap.context(() => {
    const release = () => document.body.classList.remove('arriving')
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const sky = one('.landscape')
      const x = gsap.quickTo(sky, 'x', { duration: 1.35, ease: 'power3.out' })
      const y = gsap.quickTo(sky, 'y', { duration: 1.35, ease: 'power3.out' })
      const tilt = gsap.quickTo('.summit-title', 'x', { duration: 1.1, ease: 'power3.out' })
      hero.addEventListener(
        'pointermove',
        (e) => {
          if (!hero.classList.contains('active') || root.classList.contains('travelling')) return
          const u = e.clientX / innerWidth - 0.5
          x(u * -12)
          y((e.clientY / innerHeight - 0.5) * -9)
          tilt(u * 15)
        },
        { signal: events.signal },
      )
      all('.magnet').forEach((el) => {
        const ax = gsap.quickTo(el, 'x', { duration: 0.48, ease: 'power3.out' })
        const ay = gsap.quickTo(el, 'y', { duration: 0.48, ease: 'power3.out' })
        el.addEventListener(
          'pointermove',
          (e) => {
            const r = el.getBoundingClientRect()
            ax((e.clientX - r.left - r.width / 2) * 0.078)
            ay((e.clientY - r.top - r.height / 2) * 0.18)
          },
          { signal: events.signal },
        )
        el.addEventListener(
          'pointerleave',
          () => {
            ax(0)
            ay(0)
          },
          { signal: events.signal },
        )
      })
    }
    if (entrance && scrollY < 30) {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.opening', { opacity: 0.32, duration: 0.48, clearProps: 'opacity' }, 0)
        .from(
          'h1 span',
          { yPercent: 108, rotateX: -21, duration: 0.84, stagger: 0.038, clearProps: 'transform' },
          0.14,
        )
        .from(
          '.mast, .availability, .role p span, .role p em, .role > span, .work, .baseline',
          { y: 13, opacity: 0.18, duration: 0.5, stagger: 0.066, clearProps: 'transform,opacity' },
          0.24,
        )
        .fromTo(
          '.role p em',
          { clipPath: 'inset(-20% 100% -25% -8%)' },
          {
            clipPath: 'inset(-20% -8% -25% -8%)',
            duration: 0.58,
            ease: 'power2.inOut',
            clearProps: 'clipPath',
          },
          0.54,
        )
    }
    release()
    const headings = 'main h2, .flutter-head h3'
    const introGroups = all(
      `${headings}, .numbers, .identity p, .credit, .set, .archive, .award-story, .hero-work, .filter, [data-award] strong, .documents article, .mail`,
    )
    // Count only the area below the fixed header on the way back up. Longer
    // multi-line titles can start once their first line is in the viewport.
    const headlineThreshold = 0.42
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target
          const headline = el.matches(headings)
          if (!entry.isIntersecting) {
            if (headline) {
              el.classList.remove('entered')
              el.classList.add('queued')
            }
            continue
          }
          const threshold = headline ? headlineThreshold : 0.2
          if (
            entry.intersectionRatio < threshold &&
            entry.intersectionRect.height < Math.min(112, innerHeight * 0.2)
          )
            continue
          el.classList.remove('queued')
          if (!el.classList.contains('entered')) {
            el.classList.toggle('expedited', root.classList.contains('travelling') && !headline)
            el.classList.add('entered')
          }
          if (!headline) reveals.unobserve(el)
        }
      },
      { threshold: [0, 0.2, headlineThreshold], rootMargin: `-${one('.mast').offsetHeight}px 0px 0px` },
    )
    const waiting = introGroups.filter(
      (el) => el.matches(headings) || el.getBoundingClientRect().top > innerHeight * 0.73,
    )
    waiting.forEach((el) => {
      if (el.matches(headings)) el.classList.add('queued')
      reveals.observe(el)
    })
    events.signal.addEventListener(
      'abort',
      () => {
        reveals.disconnect()
        introGroups.forEach((el) => el.classList.remove('entered', 'queued', 'expedited'))
      },
      { once: true },
    )
  })
  function label() {
    if (root.classList.contains('light-scroll')) return
    gsap.from('.app-label button span', {
      y: 9,
      opacity: 0.15,
      duration: 0.32,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  }
  return {
    label,
    feature(direction: number) {
      gsap.from('.display .shot', {
        xPercent: direction * 3,
        scale: 1.08,
        opacity: 0.5,
        duration: 0.56,
        ease: 'power3.out',
      })
      gsap.from('.work-description h3', {
        y: 14,
        opacity: 0.15,
        duration: 0.43,
        clearProps: 'transform,opacity',
        ease: 'power3.out',
      })
    },
    preview() {
      gsap.from('.peek img', {
        scale: 1.08,
        clipPath: 'inset(0 100% 0 0)',
        duration: 0.5,
        ease: 'power3.out',
      })
    },
    note() {
      gsap.fromTo(
        '.tech-note',
        { opacity: 0.35, x: 12 },
        { opacity: 1, x: 0, duration: 0.38, overwrite: true },
      )
    },
    menu(open: boolean, done?: () => void) {
      nav?.kill()
      nav = gsap.timeline({ onComplete: done })
      if (open)
        nav
          .fromTo(
            '#index',
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', duration: 0.52, ease: 'power3.inOut' },
          )
          .fromTo(
            'nav a span',
            { yPercent: 110 },
            { yPercent: 0, stagger: 0.04, duration: 0.56, ease: 'power3.out' },
            0.18,
          )
      else
        nav
          .to('nav a span', { yPercent: -110, stagger: 0.02, duration: 0.25 })
          .to('#index', { clipPath: 'inset(0 0 100% 0)', duration: 0.43, ease: 'power3.inOut' }, 0.1)
    },
    expand(source: HTMLElement | null) {
      const thumb = source?.querySelector('img')
      const target = one('.enlarged')
      if (thumb && target && thumb.getBoundingClientRect().width) {
        const state = Flip.getState(thumb, { simple: true })
        target.dataset.flipId = thumb.getAttribute('data-flip-id')!
        Flip.from(state, {
          targets: target,
          scale: true,
          duration: 0.66,
          ease: 'power3.inOut',
          absolute: false,
        })
      }
      gsap.from('.body>div>.case-text,.body>.record', {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.58,
        ease: 'power3.out',
      })
    },

    destroy() {
      events.abort()
      nav?.progress(1).kill()
      ctx.revert()
      gsap.set('.magnet,#index,nav a span', { clearProps: 'transform,clipPath' })
    },
  }
}

import Lenis from 'lenis'
import { useCallback, useEffect, useRef } from 'react'

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

/**
 * Smooth scroll via Lenis for full-page views (landing, browse, feedbacks).
 * Nested panels (AI mode) use {@link useNativePanelScroll} instead.
 */
export default function useLenisScroll({ enabled = true } = {}) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.85,
      wheelMultiplier: 1,
    })

    lenisRef.current = lenis

    let rafId = 0
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    function onKeyDown(event) {
      if (document.querySelector('.app-shell--ai-mode')) return
      if (isEditableTarget(event.target)) return

      const line = 64
      const page = Math.max(window.innerHeight * 0.88, line * 4)
      let delta = 0

      switch (event.key) {
        case 'ArrowDown':
          delta = line
          break
        case 'ArrowUp':
          delta = -line
          break
        case 'PageDown':
          delta = page
          break
        case 'PageUp':
          delta = -page
          break
        case ' ':
          delta = event.shiftKey ? -page : page
          break
        case 'Home':
          lenis.scrollTo(0)
          event.preventDefault()
          return
        case 'End':
          lenis.scrollTo(lenis.limit)
          event.preventDefault()
          return
        default:
          return
      }

      lenis.scrollTo(lenis.scroll + delta)
      event.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling')
      document.body.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling')
      document.documentElement.style.removeProperty('overflow')
      document.body.style.removeProperty('overflow')
    }
  }, [enabled])

  const scrollTo = useCallback((target, options = {}) => {
    const lenis = lenisRef.current
    const offset = options.offset ?? 0

    if (lenis) {
      lenis.scrollTo(target, { offset, ...options })
      return
    }

    const el =
      typeof target === 'string' ? document.querySelector(target)
      : target instanceof Element ? target
      : null
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return { scrollTo, lenisRef }
}
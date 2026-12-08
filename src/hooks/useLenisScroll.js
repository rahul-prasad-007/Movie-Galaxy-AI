import Lenis from 'lenis'
import { useCallback, useEffect, useRef } from 'react'

/**
 * Smooth scroll via Lenis (mouse wheel + programmatic).
 * @param {Object} options
 * @param {HTMLElement | null} [options.wrapper] — scroll viewport (AI inner panel)
 * @param {HTMLElement | null} [options.content] — tall scrollable content inside wrapper
 * @param {HTMLElement | null} [options.eventsTarget] — element that receives wheel events
 * @param {boolean} [options.enabled=true]
 */
export default function useLenisScroll({
  wrapper = null,
  content = null,
  eventsTarget = null,
  enabled = true,
} = {}) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const lenisOptions = {
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.85,
      wheelMultiplier: 1,
    }

    if (wrapper && content) {
      lenisOptions.wrapper = wrapper
      lenisOptions.content = content
      if (eventsTarget) {
        lenisOptions.eventsTarget = eventsTarget
      }
    }

    const lenis = new Lenis(lenisOptions)
    lenisRef.current = lenis

    let rafId = 0
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [enabled, wrapper, content, eventsTarget])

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
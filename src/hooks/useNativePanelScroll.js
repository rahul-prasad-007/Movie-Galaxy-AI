import { useEffect } from 'react'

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

/** Keyboard scrolling for AI mode panel (mouse wheel uses native overflow on scrollEl). */
export default function useNativePanelScroll(scrollEl) {
  useEffect(() => {
    if (!scrollEl) return undefined

    function onKeyDown(event) {
      if (!scrollEl.isConnected) return
      if (!document.querySelector('.app-shell--ai-mode')) return
      if (isEditableTarget(event.target)) return
      if (scrollEl.scrollHeight <= scrollEl.clientHeight + 1) return

      const line = 56
      const page = Math.max(scrollEl.clientHeight * 0.9, line * 3)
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
          scrollEl.scrollTo({ top: 0, behavior: 'smooth' })
          event.preventDefault()
          return
        case 'End':
          scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: 'smooth' })
          event.preventDefault()
          return
        default:
          return
      }

      scrollEl.scrollBy({ top: delta, behavior: 'smooth' })
      event.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown, { capture: false })
    return () => window.removeEventListener('keydown', onKeyDown, { capture: false })
  }, [scrollEl])
}
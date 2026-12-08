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

function isNestedScrollable(start, stopAt) {
  let node = start
  while (node && node !== stopAt) {
    if (node instanceof HTMLElement && node !== stopAt) {
      const style = getComputedStyle(node)
      const scrollable =
        ['auto', 'scroll', 'overlay'].includes(style.overflowY) &&
        node.scrollHeight > node.clientHeight + 1
      if (scrollable) return true
    }
    node = node.parentElement
  }
  return false
}

/** Native scroll inside a panel (AI mode): mouse wheel + keyboard arrows/Page/Space/Home/End */
export default function useNativePanelScroll(screenEl, scrollEl) {
  useEffect(() => {
    if (!screenEl || !scrollEl) return undefined

    function onWheel(event) {
      if (scrollEl.scrollHeight <= scrollEl.clientHeight + 1) return
      if (scrollEl.contains(event.target) && !isNestedScrollable(event.target, scrollEl)) {
        return
      }
      if (isNestedScrollable(event.target, screenEl)) return

      const max = scrollEl.scrollHeight - scrollEl.clientHeight
      const next = Math.min(max, Math.max(0, scrollEl.scrollTop + event.deltaY))
      if (next === scrollEl.scrollTop) return

      scrollEl.scrollTop = next
      event.preventDefault()
    }

    function onKeyDown(event) {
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

    screenEl.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      screenEl.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [screenEl, scrollEl])
}
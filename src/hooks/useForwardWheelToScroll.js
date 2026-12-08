import { useEffect } from 'react'

function isNestedScrollable(start, container) {
  let node = start
  while (node && node !== container) {
    if (node instanceof HTMLElement) {
      const style = getComputedStyle(node)
      const scrollableY =
        ['auto', 'scroll', 'overlay'].includes(style.overflowY) &&
        node.scrollHeight > node.clientHeight + 1
      if (scrollableY) return true
    }
    node = node.parentElement
  }
  return false
}

/**
 * When the document or parent uses overflow:hidden, wheel over chrome/deck
 * does not reach the scroll container — forward wheel deltas there.
 */
export default function useForwardWheelToScroll(containerRef, scrollRef) {
  useEffect(() => {
    const container = containerRef.current
    const scroller = scrollRef.current
    if (!container || !scroller) return undefined

    function onWheel(event) {
      if (scroller.scrollHeight <= scroller.clientHeight + 1) return
      if (isNestedScrollable(event.target, container)) return

      const maxScroll = scroller.scrollHeight - scroller.clientHeight
      const next = Math.min(
        maxScroll,
        Math.max(0, scroller.scrollTop + event.deltaY),
      )

      if (next === scroller.scrollTop) return

      scroller.scrollTop = next
      event.preventDefault()
    }

    container.addEventListener('wheel', onWheel, { passive: false })
    return () => container.removeEventListener('wheel', onWheel)
  }, [containerRef, scrollRef])
}
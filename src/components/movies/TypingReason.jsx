import { useEffect, useState } from 'react'

const CHAR_MS = 22

export default function TypingReason({
  text,
  startDelayMs = 0,
  prefix = '💬',
  wrapperClassName = '',
}) {
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!text) return undefined

    let intervalId
    let charIndex = 0

    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        charIndex += 1
        setShown(text.slice(0, charIndex))
        if (charIndex >= text.length) {
          window.clearInterval(intervalId)
          intervalId = undefined
          setDone(true)
        }
      }, CHAR_MS)
    }, startDelayMs)

    return () => {
      window.clearTimeout(timeoutId)
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [text, startDelayMs])

  if (!text) return null

  return (
    <p className={`ai-reason ai-reason--typing ${wrapperClassName}`.trim()}>
      {prefix ?
        <span className="ai-reason-prefix">{prefix}</span>
      : null}
      <span className="ai-reason-body">
        <span>{shown}</span>
        {!done && <span className="ai-typing-caret" aria-hidden="true" />}
      </span>
    </p>
  )
}

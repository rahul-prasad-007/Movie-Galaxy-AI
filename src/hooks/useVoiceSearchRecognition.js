import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Web Speech API with interim text; onFinal runs when recognition ends with content,
 * unless the user aborted with cancelRecognition / toggleListening.
 */
export default function useVoiceSearchRecognition({
  lang = 'en-IN',
  onFinal,
  onError,
} = {}) {
  const recognitionRef = useRef(null)
  const onFinalRef = useRef(onFinal)
  const onErrorRef = useRef(onError)
  const cancelFinalizeRef = useRef(false)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  const [listening, setListening] = useState(false)
  const [liveLine, setLiveLine] = useState('')
  const accRef = useRef({ spoken: '', interim: '' })

  const cancelRecognition = useCallback(() => {
    cancelFinalizeRef.current = true
    try {
      recognitionRef.current?.abort()
    } catch {
      /* ignore */
    }
    recognitionRef.current = null
    setListening(false)
    accRef.current = { spoken: '', interim: '' }
    setLiveLine('')
  }, [])

  const startListening = useCallback(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Ctor) {
      onErrorRef.current?.(
        new Error('Speech recognition is not supported in this browser.'),
      )
      return
    }

    try {
      recognitionRef.current?.abort()
    } catch {
      /* ignore */
    }

    cancelFinalizeRef.current = false
    accRef.current = { spoken: '', interim: '' }
    setLiveLine('')

    const r = new Ctor()
    r.continuous = false
    r.interimResults = true
    r.lang = lang
    r.maxAlternatives = 1

    r.onstart = () => {
      setListening(true)
    }

    r.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i]
        const text = res[0]?.transcript ?? ''
        if (res.isFinal) {
          accRef.current.spoken = `${accRef.current.spoken} ${text}`.trim()
        } else {
          interim += text
        }
      }
      accRef.current.interim = interim
      const display = [accRef.current.spoken, interim].filter(Boolean).join(' ')
      setLiveLine(display.trim())
    }

    r.onerror = (event) => {
      if (
        event.error === 'no-speech' ||
        event.error === 'audio-capture' ||
        event.error === 'aborted'
      ) {
        /* benign */
      } else if (event.error === 'not-allowed') {
        cancelFinalizeRef.current = true
        onErrorRef.current?.(new Error('Microphone permission denied.'))
      } else if (event.error !== 'network') {
        console.warn('SpeechRecognition error:', event.error)
      }
    }

    r.onend = () => {
      recognitionRef.current = null
      setListening(false)
      const skip = cancelFinalizeRef.current
      cancelFinalizeRef.current = false

      const spoken = accRef.current.spoken.trim()
      const lastInterim = accRef.current.interim.trim()
      accRef.current = { spoken: '', interim: '' }
      setLiveLine('')

      if (skip) return

      const text = spoken || lastInterim
      if (text) {
        onFinalRef.current?.(text)
      }
    }

    recognitionRef.current = r
    try {
      r.start()
    } catch (e) {
      recognitionRef.current = null
      setListening(false)
      onErrorRef.current?.(
        e instanceof Error ? e : new Error('Unable to start voice search.'),
      )
    }
  }, [lang])

  const toggleListening = useCallback(() => {
    if (listening) {
      cancelRecognition()
    } else {
      startListening()
    }
  }, [listening, startListening, cancelRecognition])

  useEffect(() => () => cancelRecognition(), [cancelRecognition])

  return {
    listening,
    liveLine,
    startListening,
    cancelRecognition,
    toggleListening,
  }
}

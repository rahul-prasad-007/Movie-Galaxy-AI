import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

function extractYouTubeKey(trailerUrl) {
  if (!trailerUrl) return ''

  const embedMatch = trailerUrl.match(/youtube\.com\/embed\/([^?&]+)/i)
  if (embedMatch?.[1]) return decodeURIComponent(embedMatch[1])

  const watchMatch = trailerUrl.match(/[?&]v=([^?&]+)/i)
  if (watchMatch?.[1]) return decodeURIComponent(watchMatch[1])

  const shortMatch = trailerUrl.match(/youtu\.be\/([^?&#]+)/i)
  if (shortMatch?.[1]) return decodeURIComponent(shortMatch[1])

  const shortsMatch = trailerUrl.match(/youtube\.com\/shorts\/([^?&#]+)/i)
  if (shortsMatch?.[1]) return decodeURIComponent(shortsMatch[1])

  return ''
}

function buildEmbedUrl(videoKey) {
  if (!videoKey) return ''
  return `https://www.youtube.com/embed/${encodeURIComponent(videoKey)}?autoplay=1&mute=1`
}

export default function TrailerModal({ isOpen, title, trailerUrl, onClose }) {
  const prefersReduced = useReducedMotion()
  const videoKey = extractYouTubeKey(trailerUrl)
  const embedUrl = buildEmbedUrl(videoKey)

  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, onClose])

  const motionEase = prefersReduced ? [0, 0, 1, 1] : [0.22, 1, 0.36, 1]
  const overlayDuration = prefersReduced ? 0.12 : 0.35
  const stageDuration = prefersReduced ? 0.12 : 0.42

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="trailer-modal-overlay"
          onClick={onClose}
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: overlayDuration, ease: motionEase }}
        >
          <motion.div
            className="trailer-modal-stage"
            role="dialog"
            aria-modal="true"
            aria-labelledby="trailer-modal-title"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.96 }}
            transition={{ duration: stageDuration, ease: motionEase }}
          >
            <div className="trailer-modal-chrome">
              <h2 id="trailer-modal-title" className="trailer-modal-title">
                🎬 {title}
              </h2>
              <button
                type="button"
                className="trailer-modal-close"
                onClick={onClose}
                aria-label="Close trailer"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
                  />
                </svg>
              </button>
            </div>

            {embedUrl ?
              <div className="trailer-modal-aspect">
                <iframe
                  className="trailer-modal-iframe"
                  src={embedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            : (
              <p className="trailer-modal-fallback">
                <a href={trailerUrl} target="_blank" rel="noreferrer">
                  Open trailer on YouTube
                </a>
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

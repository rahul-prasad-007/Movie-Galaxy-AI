import { motion } from 'framer-motion'
import { useState } from 'react'
import { saveUserFeedback } from '../../utils/feedbacksStore'

const CARD =
  'relative rounded-3xl bg-gradient-to-tr from-fuchsia-500/90 via-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_32px_rgba(168,85,247,0.2)]'

/** Navbar #landing-feedback lands here; list view via `onOpenFeedbacks`. */
export default function LandingFeedback({ onOpenFeedbacks }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const displayed = hoverRating || rating

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedName = name.trim() || 'Anonymous'
    const trimmedMsg = message.trim() || '(No message)'
    const stars = rating > 0 ? rating : 5
    saveUserFeedback({
      name: trimmedName,
      rating: stars,
      message: trimmedMsg,
    })
    setName('')
    setMessage('')
    setRating(0)
    setHoverRating(0)
    onOpenFeedbacks?.()
  }

  function openOthers() {
    onOpenFeedbacks?.()
  }

  return (
    <section
      id="landing-feedback"
      className="relative mt-20 w-full scroll-mt-28 bg-transparent pt-1 pb-2 md:mt-28 md:pb-4"
      aria-labelledby="landing-feedback-heading"
    >
      <motion.div
        className="mx-auto max-w-xl px-0 sm:px-2 lg:max-w-[36rem]"
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="mx-auto mb-10 max-w-lg text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-purple-400">
            Feedback
          </p>
          <h2
            id="landing-feedback-heading"
            className="mt-3 text-balance text-3xl font-bold leading-tight text-white md:text-4xl"
          >
            We Value Your{' '}
            <span className="bg-gradient-to-r from-fuchsia-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
              Feedback
            </span>
          </h2>
          <p className="mt-4 text-pretty text-[0.95rem] leading-relaxed text-gray-400 md:text-base">
            Help us improve your movie experience by sharing your thoughts with us.
          </p>
        </header>

        <div className={CARD}>
          <form
            onSubmit={handleSubmit}
            className="rounded-[calc(1.5rem-2px)] bg-gradient-to-b from-zinc-950/95 via-[#0a0812]/98 to-zinc-950/95 px-5 py-7 backdrop-blur-xl sm:px-7 sm:py-8 md:px-10 md:py-10"
          >
            <label className="block">
              <span className="text-sm font-medium text-white">Your Name</span>
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/12 bg-black/35 px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-sm transition focus-within:border-purple-500/40 focus-within:ring-1 focus-within:ring-purple-500/30">
                <span className="text-base text-purple-400/90" aria-hidden>
                  👤
                </span>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none md:text-[0.95rem]"
                />
              </div>
            </label>

            <div className="mt-6">
              <span className="text-sm font-medium text-white">Your Rating</span>
              <div
                className="mt-3 flex flex-wrap justify-center gap-1 sm:justify-start sm:gap-1.5"
                role="group"
                aria-label="Rating from 1 to 5 stars"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(n)}
                    className={`rounded-md px-0.5 text-3xl leading-none transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60 ${
                      n <= displayed ? 'text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.45)]'
                      : 'text-zinc-600'
                    }`}
                    aria-label={`${n} star${n !== 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="mt-2 text-center text-xs text-zinc-500 sm:text-left">
                Select your rating
              </p>
            </div>

            <label className="mt-8 block">
              <span className="text-sm font-medium text-white">Your Feedback</span>
              <div className="mt-2 flex gap-3 rounded-xl border border-white/12 bg-black/35 p-3.5 pb-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-sm focus-within:border-purple-500/40 focus-within:ring-1 focus-within:ring-purple-500/30">
                <span className="pt-0.5 text-base text-purple-400/90" aria-hidden>
                  💬
                </span>
                <textarea
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your feedback here..."
                  rows={6}
                  className="min-h-[132px] w-full resize-y bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none md:min-h-[140px] md:text-[0.95rem]"
                />
              </div>
            </label>

            <button
              type="submit"
              className="group mt-8 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-sky-500 px-8 py-3 text-base font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.4)] transition hover:shadow-[0_0_40px_rgba(56,189,248,0.35)] md:py-3.5"
            >
              <span className="text-lg transition group-hover:-translate-y-px group-hover:translate-x-0.5" aria-hidden>
                ✈️
              </span>
              Submit Feedback
            </button>
          </form>
        </div>

        <div className="mx-auto mt-6 flex justify-center px-2">
          <button
            type="button"
            onClick={openOthers}
            className="flex min-h-[46px] w-full max-w-[min(100%,20rem)] items-center justify-center gap-2 rounded-xl border border-white/18 bg-black/35 px-6 py-2.5 text-sm font-medium text-zinc-100 backdrop-blur-sm transition hover:border-white/28 hover:bg-white/[0.07] sm:w-auto sm:max-w-none sm:min-w-[16rem]"
          >
            <span aria-hidden>📋</span>
            See What Others Say
          </button>
        </div>
      </motion.div>
    </section>
  )
}

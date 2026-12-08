import { motion } from 'framer-motion'
import { useMemo } from 'react'
import useLenisScroll from '../hooks/useLenisScroll'
import { getMergedFeedbacks } from '../utils/feedbacksStore'

function StarRow({ n }) {
  return (
    <span className="text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.35)]" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? 'text-purple-400' : 'text-zinc-600'}>
          ★
        </span>
      ))}
    </span>
  )
}

function formatWhen(ts) {
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

export default function LandingFeedbacksPage({ onBack, onBrowse }) {
  const items = useMemo(() => getMergedFeedbacks(), [])
  useLenisScroll({ enabled: true })

  return (
    <div className="landing-root smooth-scroll-y min-h-screen overflow-x-clip bg-[#030308] font-sans text-white antialiased">
      <div className="pointer-events-none fixed inset-0 z-0 opacity-40">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(1.5px 1.5px at 20% 30%, rgba(255,255,255,0.35) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 60% 70%, rgba(255,255,255,0.28) 50%, transparent 51%), radial-gradient(1px 1px at 80% 20%, rgba(200,225,255,0.35) 50%, transparent 51%)',
            backgroundSize: '220px 220px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 pb-16 pt-6 sm:px-5 sm:pt-8 md:px-10 md:pt-12 lg:max-w-4xl">
        <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex w-fit items-center gap-2 rounded-full border border-white/14 bg-black/35 px-4 py-2.5 text-sm font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/26 hover:bg-white/[0.06]"
          >
            <span aria-hidden>←</span>
            Back to home
          </button>
          <div className="text-right sm:text-end">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-purple-400">Community</p>
            <h1 className="mt-1 text-2xl font-bold md:text-3xl">
              What movie lovers{' '}
              <span className="bg-gradient-to-r from-fuchsia-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
                are saying
              </span>
            </h1>
          </div>
        </header>

        <motion.ul className="flex flex-col gap-5" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }}>
          {items.map((f) => (
            <motion.li
              key={f.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
              }}
              className="list-none"
            >
              <div className="rounded-2xl bg-gradient-to-tr from-fuchsia-500/80 via-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_24px_rgba(168,85,247,0.18)]">
                <article className="rounded-[calc(1rem-1px)] bg-gradient-to-b from-zinc-950/95 to-black/90 px-5 py-5 backdrop-blur-xl md:px-6 md:py-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{f.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">{formatWhen(f.createdAt)}</p>
                    </div>
                    <StarRow n={f.rating} />
                  </div>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-gray-300">{f.message}</p>
                  {String(f.id).startsWith('user-') ?
                    <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-cyan-400/90">
                      Submitted by you
                    </p>
                  : null}
                </article>
              </div>
            </motion.li>
          ))}
        </motion.ul>

        <div className="mx-auto mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border border-white/16 px-6 py-3 text-sm font-medium text-zinc-200 transition hover:border-white/28 hover:bg-white/[0.05]"
          >
            Share more feedback
          </button>
          <button
            type="button"
            onClick={onBrowse}
            className="rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-sky-500 px-8 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] transition hover:shadow-[0_0_32px_rgba(56,189,248,0.3)]"
          >
            Open Movie Galaxy
          </button>
        </div>
      </div>
    </div>
  )
}

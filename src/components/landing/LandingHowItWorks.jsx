import { motion, useReducedMotion } from 'framer-motion'
import { createPortal } from 'react-dom'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import LandingFeedback from './LandingFeedback'
import cometSky from '../../assets/cometSky.png'
import kernelPng from '../../assets/kernel.png'
import popcornCta from '../../assets/popcornCta.png'

const STEPS = [
  {
    step: 'Step 1',
    icon: '😁',
    title: 'Describe Your Mood',
    description: 'Tell us how you feel or what you want to watch.',
  },
  {
    step: 'Step 2',
    icon: '🧠',
    title: 'AI Analyzes',
    description: 'Our AI analyzes your input and finds perfect matches.',
  },
  {
    step: 'Step 3',
    icon: '🍿',
    title: 'Get Perfect Movies',
    description: 'Receive personalized recommendations instantly.',
  },
]

const headerVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

const stepCardVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

function StepConnector() {
  return (
    <div
      className="relative hidden h-full min-h-[120px] shrink-0 flex flex-col items-center justify-center md:flex md:w-14 lg:w-20"
      aria-hidden
    >
      <div className="relative h-px w-full border-t border-dashed border-fuchsia-500/45 shadow-[0_0_12px_rgba(168,85,247,0.35)]" />
      <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-500 shadow-[0_0_14px_rgba(168,85,247,0.9)]" />
    </div>
  )
}

/** Full-viewport kernel shower — portal; sprites use `kernel.png` */

function ViewportKernelField({ particles, onRemove }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[10050] overflow-hidden" aria-hidden>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute will-change-transform"
          style={{
            left: p.ox,
            top: p.oy,
            width: p.size,
            height: p.size,
            marginLeft: -p.size / 2,
            marginTop: -p.size / 2,
          }}
          initial={{
            x: 0,
            y: 0,
            rotate: p.spin0,
            scale: p.scale0,
            opacity: 1,
          }}
          animate={{
            x: p.dx,
            y: p.dy,
            rotate: p.spin0 + p.rotDelta,
            scale: [p.scale0, 1.05, 0.88],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: p.dur,
            times: [0, 0.5, 1],
            ease: [0.1, 0.35, 0.37, 0.99],
          }}
          onAnimationComplete={() => onRemove(p.id)}
        >
          <img
            src={kernelPng}
            alt=""
            width={48}
            height={48}
            draggable={false}
            className="h-full w-full object-contain object-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]"
          />
        </motion.div>
      ))}
    </div>,
    document.body,
  )
}

export default function LandingHowItWorks({ onBrowse, onOpenFeedbacks }) {
  const prefersReduced = useReducedMotion()
  const nextId = useRef(0)
  const popcornRef = useRef(null)
  const [petals, setPetals] = useState([])
  const [popcornHover, setPopcornHover] = useState(false)

  const removePetal = useCallback((id) => {
    setPetals((prev) => prev.filter((p) => p.id !== id))
  }, [])

  /** Radial “flower” bursts across the viewport from the popcorn anchor */
  const spawnFlowerWave = useCallback(
    (mode) => {
      if (prefersReduced) return

      const el = popcornRef.current
      const w = window.innerWidth
      const h = window.innerHeight
      let ox = w * 0.78
      let oy = h * 0.42
      if (el) {
        const r = el.getBoundingClientRect()
        ox = r.left + r.width * 0.52
        oy = r.top + r.height * 0.34
      }

      const count =
        mode === 'click' ? 20
        : mode === 'hoverTick' ? 7
        : 12

      const petalsMax = 160
      setPetals((prev) => {
        const trim = prev.length > petalsMax ? prev.slice(-80) : prev
        const batch = Array.from({ length: count }, (_, i) => {
          const angle = Math.random() * Math.PI * 2
          const petalLane = (i % 8) * ((Math.PI * 2) / 8) + (Math.random() - 0.5) * 0.45
          const mix = Math.random() < 0.68 ? petalLane : angle
          const reach = (0.35 + Math.random() * 0.55) * Math.max(w, h) * 0.82
          const dx = Math.cos(mix) * reach + (Math.random() - 0.5) * w * 0.06
          const dy = Math.sin(mix) * reach + (Math.random() - 0.5) * h * 0.06
          const dur =
            mode === 'click' ? 2.45 + Math.random() * 0.95 : 2.05 + Math.random() * 0.75
          const size = 22 + Math.random() * 16
          return {
            id: `p-${++nextId.current}`,
            ox,
            oy,
            dx,
            dy,
            dur,
            size,
            spin0: Math.random() * 360,
            rotDelta: 96 + Math.random() * 200,
            scale0: 0.52 + Math.random() * 0.28,
          }
        })
        return [...trim, ...batch]
      })
    },
    [prefersReduced],
  )

  useEffect(() => {
    if (prefersReduced || !popcornHover) return
    const tick = () => spawnFlowerWave('hoverTick')
    tick()
    const id = window.setInterval(tick, 780)
    return () => window.clearInterval(id)
  }, [popcornHover, prefersReduced, spawnFlowerWave])

  const handlePopcornClick = () => {
    spawnFlowerWave('click')
    window.setTimeout(() => spawnFlowerWave('click'), 360)
  }

  return (
    <section
      id="landing-how"
      className="relative w-full scroll-mt-28 bg-transparent py-14 sm:py-20 md:py-24"
      aria-labelledby="how-heading"
    >
      {!prefersReduced && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(ellipse_65%_45%_at_50%_30%,rgba(59,130,246,0.06),transparent_65%)]"
          aria-hidden
        />
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 md:px-12 lg:px-20">
        <motion.header
          className="mx-auto max-w-4xl text-center"
          variants={headerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.35 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-purple-400">
            HOW IT WORKS
          </p>
          <h2
            id="how-heading"
            className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl lg:text-[2.65rem]"
          >
            <span className="block">Simple Steps to Find Your</span>
            <span className="mt-2 inline-block bg-gradient-to-r from-sky-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              Perfect Movie
            </span>
          </h2>
        </motion.header>

        {/* Steps */}
        <motion.div
          className="mt-14 flex flex-col items-stretch gap-10 md:mt-16 md:flex-row md:items-stretch md:justify-center md:gap-0"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.12, delayChildren: 0.08 },
            },
          }}
        >
          {STEPS.map((item, index) => (
            <Fragment key={item.step}>
              <motion.article
                variants={stepCardVariants}
                className="flex min-w-0 flex-1 flex-col"
              >
                <div className="relative h-full rounded-2xl bg-gradient-to-tr from-fuchsia-500/90 via-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_28px_rgba(168,85,247,0.22)]">
                  <div className="flex h-full flex-col rounded-[calc(1rem-2px)] bg-gradient-to-b from-white/[0.07] to-zinc-950/95 px-6 py-8 backdrop-blur-xl md:px-7">
                    <div className="relative mx-auto" aria-hidden>
                      <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-purple-500/50 to-blue-600/30 opacity-70 blur-xl" />
                      <div className="relative flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-blue-500 shadow-[0_0_24px_rgba(168,85,247,0.4)] ring-2 ring-white/10 md:h-[4.5rem] md:w-[4.5rem]">
                        <span className="select-none text-[2.1rem] leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] md:text-[2.25rem]">
                          {item.icon}
                        </span>
                      </div>
                    </div>
                    <p className="mt-5 text-center text-xs font-semibold uppercase tracking-[0.2em] text-purple-400">
                      {item.step}
                    </p>
                    <h3 className="mt-2 text-center text-lg font-bold text-white md:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-center text-sm leading-relaxed text-gray-400 md:text-[0.95rem]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
              {index < STEPS.length - 1 ?
                <StepConnector />
              : null}
            </Fragment>
          ))}
        </motion.div>

        {/* Feedback — same starfield BG as Features / rest of astro region */}
        <LandingFeedback onOpenFeedbacks={onOpenFeedbacks} />

        {/* Extra comet between feedback corridor and popcorn CTA */}
        <div
          className="pointer-events-none relative mt-2 min-h-[5.75rem] w-full overflow-hidden md:mt-3 md:min-h-[7.25rem]"
          aria-hidden
        >
          <div className="absolute right-[1%] top-1/2 -translate-y-[42%] overflow-hidden md:right-[4%]">
            <img
              src={cometSky}
              alt=""
              draggable={false}
              style={{ animationDelay: '-5.35s' }}
              className="landing-comet-fly pointer-events-none w-[min(44vw,420px)] min-w-[176px] max-w-none opacity-[0.62] saturate-[0.92] brightness-[0.93] contrast-[1.06]"
            />
          </div>
        </div>

        {/* CTA banner — layout: copy left | centered pill CTA | 3D popcorn asset right */}
        <motion.div
          className="mt-2 md:mt-4"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative rounded-[1.75rem] bg-gradient-to-br from-fuchsia-500 via-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_48px_rgba(168,85,247,0.22),0_0_32px_rgba(34,211,238,0.12)]">
            <div className="relative overflow-hidden rounded-[calc(1.75rem-1.5px)] bg-gradient-to-br from-[#06060a] via-[#0a0612] to-[#050508] px-6 py-10 md:px-10 md:py-11 lg:px-12 lg:py-12">
              <div
                className="pointer-events-none absolute -right-8 top-1/2 h-[min(120%,420px)] w-[min(72%,520px)] -translate-y-1/2 translate-x-1/4 rounded-full bg-gradient-to-l from-fuchsia-600/35 via-purple-600/12 to-transparent blur-3xl"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]"
                aria-hidden
              />

              <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(240px,auto)_minmax(260px,1.1fr)] lg:items-center lg:gap-8 xl:gap-14">
                <div className="max-w-xl text-left">
                  <h3 className="text-[1.375rem] font-bold leading-snug tracking-tight text-white md:text-3xl lg:text-[clamp(1.5rem,2.2vw,2rem)]">
                    Ready to Discover Your Next{' '}
                    <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-500 bg-clip-text text-transparent">
                      Favorite Movie?
                    </span>
                  </h3>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-gray-400 md:text-[1.05rem]">
                    Join thousands of movie lovers and let AI find your perfect match.
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3 justify-self-center">
                  <motion.button
                    type="button"
                    onClick={() => {
                      handlePopcornClick()
                      onBrowse?.()
                    }}
                    whileHover={prefersReduced ? undefined : { scale: 1.035 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    className="flex min-h-[54px] w-full max-w-[min(320px,100%)] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-violet-500 to-sky-400 px-9 py-3.5 text-base font-semibold text-white shadow-[0_0_36px_rgba(139,92,246,0.45),0_0_28px_rgba(56,189,248,0.25)] transition-[box-shadow,filter] hover:shadow-[0_0_46px_rgba(168,85,247,0.55),0_0_38px_rgba(34,211,238,0.3)] sm:w-auto"
                  >
                    <span className="text-lg leading-none" aria-hidden>
                      ✨
                    </span>
                    Start Exploring
                  </motion.button>
                  <p className="max-w-[16rem] text-center text-[11px] leading-snug tracking-wide text-gray-500 md:text-xs">
                    No signup required • Start instantly
                  </p>
                </div>

                <div
                  ref={popcornRef}
                  className="relative mx-auto w-full max-w-[460px] justify-self-end sm:max-w-[500px] lg:mx-0 lg:max-w-[min(100%,520px)]"
                  onPointerEnter={() => !prefersReduced && setPopcornHover(true)}
                  onPointerLeave={() => setPopcornHover(false)}
                  onClick={handlePopcornClick}
                  role="presentation"
                >
                  <motion.div
                    className="relative origin-center cursor-pointer select-none"
                    whileHover={
                      prefersReduced ?
                        undefined
                      : {
                          rotate: 20,
                          transition: {
                            duration: 1.05,
                            ease: [0.22, 0.45, 0.32, 0.98],
                          },
                        }
                    }
                    whileTap={
                      prefersReduced ?
                        undefined
                      : {
                          rotate: 32,
                          scale: 0.97,
                          transition: {
                            duration: 0.55,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }
                    }
                  >
                    <img
                      src={popcornCta}
                      alt="Popcorn bucket with clapperboard and film strip"
                      className="relative z-[1] h-auto w-full object-contain object-center drop-shadow-[0_0_50px_rgba(168,85,247,0.45)] lg:object-right lg:scale-[1.12] lg:-translate-x-1"
                      draggable={false}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {!prefersReduced ?
          <ViewportKernelField particles={petals} onRemove={removePetal} />
        : null}
      </div>
    </section>
  )
}

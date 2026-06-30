import { motion, useReducedMotion } from 'framer-motion'

const FEATURE_ITEMS = [
  {
    emoji: '🤖',
    title: 'AI Recommendations',
    description:
      'Advanced AI understands your mood and suggests the perfect movies for you.',
  },
  {
    emoji: '🎤',
    title: 'Voice Search',
    description:
      'Find movies hands-free with our intelligent voice search technology.',
  },
  {
    emoji: '❤️',
    title: 'Personalized Picks',
    description:
      'Get recommendations based on your watch history and preferences.',
  },
  {
    emoji: '🎬',
    title: 'Trailer Previews',
    description: 'Watch trailers instantly and decide what to watch next.',
  },
]

const gridContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.12,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function LandingFeatures() {
  const prefersReduced = useReducedMotion()
  const hoverScale = prefersReduced ? 1 : 1.04

  return (
    <section
      id="landing-features"
      className="relative w-full scroll-mt-28 bg-transparent py-14 sm:py-20"
      aria-labelledby="features-heading"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 md:px-12 lg:px-20">
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-purple-400">
            FEATURES
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-3xl font-bold leading-tight text-white md:text-4xl lg:text-5xl"
          >
            <span className="block">Everything You Need for the</span>
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-pink-500 bg-clip-text text-transparent">
              Perfect Movie Night
            </span>
          </h2>
        </header>

        <motion.ul
          className="mt-14 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4"
          variants={gridContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {FEATURE_ITEMS.map((item) => (
            <motion.li key={item.title} variants={cardVariants} className="h-full">
              <motion.div
                whileHover={
                  prefersReduced ?
                    undefined
                  : {
                      scale: hoverScale,
                    }
                }
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="group h-full"
              >
                {/* 1px gradient frame: pink/purple (↙) → cyan (↗) */}
                <div
                  className="relative h-full rounded-2xl bg-gradient-to-tr from-fuchsia-500 via-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_32px_rgba(168,85,247,0.28),0_0_1px_rgba(255,255,255,0.08)_inset] transition-[box-shadow,filter] duration-500 group-hover:shadow-[0_0_48px_rgba(236,72,153,0.25),0_0_36px_rgba(34,211,238,0.15)] group-hover:brightness-[1.03]"
                >
                  <article className="flex h-full flex-col items-center rounded-[calc(1rem-3px)] bg-gradient-to-b from-white/[0.08] to-zinc-950/95 px-6 py-8 text-center backdrop-blur-xl">
                    {/* Icon with radial bloom + bigger glyph */}
                    <div className="relative" aria-hidden>
                      <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-purple-500/60 to-blue-600/35 opacity-70 blur-xl transition-opacity duration-500 group-hover:opacity-95" />
                      <div className="absolute -inset-1 rounded-full bg-purple-400/25 blur-md" />
                      <div className="relative flex h-[4.75rem] w-[4.75rem] items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-blue-500 shadow-[0_0_28px_rgba(168,85,247,0.45)] ring-2 ring-white/10">
                        <span className="select-none text-[2.35rem] leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
                          {item.emoji}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-gray-400">
                      {item.description}
                    </p>
                  </article>
                </div>
              </motion.div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}

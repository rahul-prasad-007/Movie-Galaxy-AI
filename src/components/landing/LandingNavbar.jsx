import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const LINKS = [
  ['Home', 'home'],
  ['Features', 'features'],
  ['How it Works', 'how'],
  ['Feedback', 'feedback'],
  ['About', 'about'],
]

const HASH_TO_ACTIVE = {
  '': 'home',
  '#landing-home': 'home',
  '#landing-features': 'features',
  '#landing-how': 'how',
  '#landing-feedback': 'feedback',
  '#landing-about': 'about',
}

export default function LandingNavbar() {
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    const sync = () => {
      setActiveId(HASH_TO_ACTIVE[window.location.hash] ?? 'home')
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 w-full px-6 pt-4 md:px-12 lg:px-20"
    >
      <nav
        className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-full border border-white/12 bg-black/25 px-5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150 sm:px-8 sm:py-4"
        aria-label="Primary"
      >
        <a
          href="#landing-home"
          onClick={() => setActiveId('home')}
          className="flex min-w-[11rem] items-center gap-2.5 rounded-lg outline-none ring-cyan-400/40 transition hover:opacity-95 focus-visible:ring-2 sm:min-w-[13rem]"
        >
          <span className="text-2xl sm:text-[1.85rem] drop-shadow-[0_0_12px_rgba(168,85,247,0.5)]" aria-hidden>
            🎬
          </span>
          <span className="text-xl font-bold tracking-tight sm:text-2xl">
            <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
              Movie
            </span>{' '}
            <span className="bg-gradient-to-r from-fuchsia-400 via-purple-500 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(192,132,252,0.45)]">
              Galaxy
            </span>
          </span>
        </a>

        <ul className="order-last flex max-w-full flex-1 basis-full flex-wrap items-center justify-center gap-x-0.5 gap-y-2 py-1 lg:order-none lg:basis-auto lg:flex-nowrap lg:gap-1 lg:py-0">
          {LINKS.map(([label, id]) => {
            const active = id === activeId
            return (
              <li key={id}>
                <a
                  href={`#landing-${id}`}
                  onClick={() => setActiveId(id)}
                  className={`relative rounded-full px-3.5 py-2 text-base transition-colors md:px-4 md:text-[1.05rem] ${
                    active ?
                      'font-semibold text-white'
                    : 'font-medium text-zinc-300/90 hover:text-white'
                  }`}
                >
                  {label}
                  {active ?
                    <span className="absolute bottom-1 left-1/2 h-0.5 w-[60%] -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 opacity-95 shadow-[0_0_14px_rgba(168,85,247,0.65)]" />
                  : null}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </motion.header>
  )
}

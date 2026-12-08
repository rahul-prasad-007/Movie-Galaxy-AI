import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSmoothScroll } from '../../context/SmoothScrollContext'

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

function NavLogo({ onNavigate }) {
  return (
    <a
      href="#landing-home"
      onClick={(event) => {
        event.preventDefault()
        onNavigate?.('home')
      }}
      className="landing-nav-logo"
    >
      <span className="landing-nav-logo-icon" aria-hidden>
        🎬
      </span>
      <span className="landing-nav-logo-text">
        <span className="landing-nav-logo-movie">Movie</span>{' '}
        <span className="landing-nav-logo-galaxy">Galaxy</span>
      </span>
    </a>
  )
}

export default function LandingNavbar() {
  const { scrollTo } = useSmoothScroll()
  const [activeId, setActiveId] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const sync = () => {
      setActiveId(HASH_TO_ACTIVE[window.location.hash] ?? 'home')
      setMenuOpen(false)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  function scrollToSection(id) {
    const target = id === 'home' ? '#landing-home' : `#landing-${id}`
    scrollTo(target, { offset: -88 })
    const hash = target
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash)
    }
  }

  function navigate(id) {
    setActiveId(id)
    setMenuOpen(false)
    scrollToSection(id)
  }

  function onNavClick(event, id) {
    event.preventDefault()
    navigate(id)
  }

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="landing-header"
      >
        <div className="landing-header-inner">
          <nav className="landing-nav-bar" aria-label="Primary">
            <NavLogo onNavigate={navigate} />

            <ul className="landing-nav-desktop">
              {LINKS.map(([label, id]) => {
                const active = id === activeId
                return (
                  <li key={id}>
                    <a
                      href={`#landing-${id}`}
                      onClick={(event) => onNavClick(event, id)}
                      className={`landing-nav-desktop-link${active ? ' landing-nav-desktop-link--active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      {label}
                    </a>
                  </li>
                )
              })}
            </ul>

            <button
              type="button"
              className="landing-nav-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="landing-nav-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden
              >
                {menuOpen ?
                  <path d="M6 6l12 12M18 6L6 18" />
                : <>
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </>
                }
              </svg>
            </button>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen ?
          <>
            <motion.button
              type="button"
              key="landing-nav-backdrop"
              className="landing-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            />
            <motion.nav
              id="landing-nav-menu"
              key="landing-nav-menu"
              className="landing-nav-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
            >
              <ul className="landing-nav-drawer-list">
                {LINKS.map(([label, id]) => {
                  const active = id === activeId
                  return (
                    <li key={id}>
                      <a
                        href={`#landing-${id}`}
                        onClick={(event) => onNavClick(event, id)}
                        className={`landing-nav-drawer-link${active ? ' landing-nav-drawer-link--active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                      >
                        {label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </motion.nav>
          </>
        : null}
      </AnimatePresence>
    </>
  )
}

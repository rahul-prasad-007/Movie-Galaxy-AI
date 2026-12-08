import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import useLenisScroll from '../hooks/useLenisScroll'
import MovieGrid from './MovieGrid'
import popcornCta from '../assets/popcornCta.png'
import { fetchDiscoverPopular, fetchMovieDetails, fetchTopRated, fetchTrending } from '../utils/tmdb'
import './AIMode.css'

const POSTER = (path) => `https://image.tmdb.org/t/p/w342${path}`
const POSTER_SIDE = (path) => `https://image.tmdb.org/t/p/w500${path}`

const MOODS = [
  {
    key: 'happy',
    emoji: '😄',
    name: 'Happy',
    tags: 'Feel Good',
    prompt:
      'I feel happy and upbeat. Recommend feel-good, uplifting, or comedic movies that match this mood.',
  },
  {
    key: 'romantic',
    emoji: '❤️',
    name: 'Romantic',
    tags: 'Date Night',
    prompt:
      'I am in a romantic mood. Recommend memorable romance and relationship-driven movies.',
  },
  {
    key: 'thriller',
    emoji: '😱',
    name: 'Thriller',
    tags: 'Dark • Suspense',
    prompt:
      'I want tension and suspense. Recommend strong thriller, horror, or psychological movies.',
  },
  {
    key: 'emotional',
    emoji: '😭',
    name: 'Emotional',
    tags: 'Cry Worthy',
    prompt:
      'I feel emotional. Recommend thoughtful, cathartic, or deeply moving drama movies.',
  },
  {
    key: 'scifi',
    emoji: '🚀',
    name: 'Sci-Fi',
    tags: 'Futuristic • Space',
    prompt:
      'I want science fiction. Recommend mind-bending, space, or futuristic movies.',
  },
  {
    key: 'anime',
    emoji: '🇯🇵',
    name: 'Anime',
    tags: 'Animation • Japan',
    prompt:
      'I want anime or Japanese animated films. Recommend acclaimed anime movies.',
  },
]

const EXAMPLE_TAGS = [
  'A mind-bending thriller',
  'Feel-good comedy',
  'Something like Interstellar',
  'Korean drama',
]

function shuffleArray(items) {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

async function fetchRandomSideMovies() {
  const randomPage = Math.floor(Math.random() * 10) + 1
  const endpoints = [
    fetchTrending(),
    fetchTopRated(),
    fetchDiscoverPopular(randomPage),
  ]
  if (randomPage > 1) {
    endpoints.push(fetchDiscoverPopular(Math.floor(Math.random() * 9) + 1))
  }

  const results = await Promise.allSettled(endpoints)
  const pool = results.flatMap((result) =>
    result.status === 'fulfilled' ?
      (result.value.results || []).filter((m) => m.poster_path)
    : [],
  )

  const unique = [...new Map(pool.map((m) => [m.id, m])).values()]
  const shuffled = shuffleArray(unique)

  if (shuffled.length >= 6) return shuffled.slice(0, 6)

  return [
    { poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
    { poster_path: '/qJ2tW55WMWQuZ36Rja3Y2X2Pj2.jpg' },
    { poster_path: '/7IiTTgloJzvgiZP5AU3sKFx8G1x.jpg' },
    { poster_path: '/vZloUkHKvSeOW2C1OHfeQZws9jt.jpg' },
    { poster_path: '/1XDDXPXGiI9iduwMrniDH4zKZPh.jpg' },
    { poster_path: '/zavvuBQfti4gjjINFjQzveXxcps.jpg' },
  ]
}

export default function AIMode({
  genreMap,
  aiResults,
  loading,
  error,
  onBack,
  onRecommend,
  onTryAnother,
  onAddToWatchlist,
  onOpenTrailer,
  watchlist = [],
}) {
  const [selectedMood, setSelectedMood] = useState('thriller')
  const [prompt, setPrompt] = useState('')
  const [sidePosters, setSidePosters] = useState({ left: [], right: [] })
  const [watchlistPosters, setWatchlistPosters] = useState({})
  const textareaRef = useRef(null)
  const resultsRef = useRef(null)
  const [screenEl, setScreenEl] = useState(null)
  const [scrollWrapper, setScrollWrapper] = useState(null)
  const [scrollContent, setScrollContent] = useState(null)
  const hasResults = aiResults.length > 0
  const { scrollTo } = useLenisScroll({
    wrapper: scrollWrapper,
    content: scrollContent,
    eventsTarget: screenEl,
    enabled: Boolean(scrollWrapper && scrollContent && screenEl),
  })
  const prefersReduced = useReducedMotion()

  function resizePromptField() {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const nextHeight = Math.min(el.scrollHeight, 96)
    el.style.height = `${Math.max(nextHeight, 48)}px`
  }

  useEffect(() => {
    resizePromptField()
  }, [prompt])

  useEffect(() => {
    const defaultMood = MOODS.find((m) => m.key === 'thriller') || MOODS[0]
    setPrompt(defaultMood.prompt)
  }, [])

  useEffect(() => {
    if (!hasResults || loading || !resultsRef.current) return undefined
    const frame = requestAnimationFrame(() => {
      scrollTo(resultsRef.current, { offset: -88 })
    })
    return () => cancelAnimationFrame(frame)
  }, [hasResults, loading, aiResults.length, scrollTo])

  useEffect(() => {
    let cancelled = false
    async function loadSidePosters() {
      try {
        const picked = await fetchRandomSideMovies()
        if (!cancelled) {
          setSidePosters({
            left: picked.slice(0, 3),
            right: picked.slice(3, 6),
          })
        }
      } catch {
        if (!cancelled) {
          const fallback = await fetchRandomSideMovies()
          setSidePosters({
            left: fallback.slice(0, 3),
            right: fallback.slice(3, 6),
          })
        }
      }
    }
    loadSidePosters()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadWatchlistPosters() {
      const ids = watchlist.map((w) => w.movieId).filter(Boolean)
      const entries = await Promise.all(
        ids.map(async (id) => {
          try {
            const detail = await fetchMovieDetails(id)
            return [id, detail.poster_path]
          } catch {
            return [id, null]
          }
        }),
      )
      if (!cancelled) {
        setWatchlistPosters(Object.fromEntries(entries.filter(([, p]) => p)))
      }
    }
    if (watchlist.length) loadWatchlistPosters()
    else setWatchlistPosters({})
    return () => { cancelled = true }
  }, [watchlist])

  function selectMood(mood) {
    setSelectedMood(mood.key)
    setPrompt(mood.prompt)
  }

  function applyPrompt(text) {
    setPrompt(text)
    textareaRef.current?.focus()
  }

  async function handleGenerate() {
    if (!prompt.trim()) {
      textareaRef.current?.focus()
      return
    }
    await onRecommend(prompt.trim())
  }

  function handleTryAnotherClick() {
    onTryAnother()
  }

  const resultsPanel =
    !loading && hasResults ?
      <motion.div
        ref={resultsRef}
        className="ai-v2-results-wide ai-v2-results-wide--inline"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ai-v2-results-panel">
          <div className="ai-v2-results-head">
            <h3 className="ai-v2-results-title">Your AI Picks</h3>
            <div className="ai-v2-results-actions">
              <button
                type="button"
                className="ai-v2-link-btn"
                onClick={() => textareaRef.current?.focus()}
              >
                Refine
              </button>
              <button type="button" className="ai-v2-link-btn" onClick={handleTryAnotherClick}>
                Try another
              </button>
            </div>
          </div>
          <MovieGrid
            animated
            slideUpAi
            items={aiResults}
            genreMap={genreMap}
            onAddToWatchlist={onAddToWatchlist}
            onOpenTrailer={onOpenTrailer}
          />
        </div>
      </motion.div>
    : null

  const leftTilts = [
    'ai-v2-side-poster--tilt-l1',
    'ai-v2-side-poster--tilt-l2',
    'ai-v2-side-poster--tilt-l3',
  ]
  const rightTilts = [
    'ai-v2-side-poster--tilt-r1',
    'ai-v2-side-poster--tilt-r2',
    'ai-v2-side-poster--tilt-r3',
  ]

  return (
    <section className="ai-v2-screen" ref={setScreenEl}>
      <div className="ai-v2-ambient" aria-hidden>
        <div className="ai-v2-ambient__orb ai-v2-ambient__orb--violet" />
        <div className="ai-v2-ambient__orb ai-v2-ambient__orb--cyan" />
        <div className="ai-v2-ambient__orb ai-v2-ambient__orb--fuchsia" />
        <div className="ai-v2-ambient__mesh" />
      </div>
      <div className="ai-v2-veil" aria-hidden />

      <header className="ai-v2-chrome">
        <div className="ai-v2-header-toolbar">
          <div className="ai-v2-logo">
            <span className="ai-v2-logo-icon" aria-hidden />
            <span className="ai-v2-logo-text">Movie Galaxy</span>
          </div>
          <button type="button" className="ai-v2-back-btn" onClick={onBack}>
            <span className="ai-v2-back-btn-label ai-v2-back-btn-label--short">← Back</span>
            <span className="ai-v2-back-btn-label ai-v2-back-btn-label--long">← Back to Home</span>
          </button>
        </div>
      </header>

      <div className="ai-v2-scroll-body" ref={setScrollWrapper}>
      <div className="ai-v2-scroll-content" ref={setScrollContent}>
      <div className="ai-v2-frame">
        <div className="ai-v2-page">
          <aside className="ai-v2-side ai-v2-side--left" aria-hidden>
            {sidePosters.left.map((movie, i) => (
              <div
                key={movie.id || movie.poster_path || `left-${i}`}
                className={`ai-v2-side-poster-wrap ${leftTilts[i]}`}
              >
                <img
                  className="ai-v2-side-poster"
                  src={POSTER_SIDE(movie.poster_path)}
                  alt=""
                  loading="lazy"
                />
              </div>
            ))}
          </aside>

          <div className="ai-v2-main">
            <header className="ai-v2-header">
              <div className="ai-v2-status-pill">
                <span className="ai-v2-sparkle" aria-hidden>✦</span>
                AI Powered
                <span className="ai-v2-online">
                  <span className="ai-v2-online-dot" aria-hidden />
                  Online
                </span>
              </div>
            </header>

            <div className="ai-v2-scroll">
            <motion.div
              className="ai-v2-hero"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="ai-v2-hero-copy"
                animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
                transition={
                  prefersReduced ?
                    undefined
                  : {
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
                }
              >
                <motion.h1
                  className="ai-v2-title"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  What are you in the{' '}
                  <span className="ai-v2-title-mood">mood</span> for?
                </motion.h1>
                <motion.p
                  className="ai-v2-subtitle"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  Tell our AI exactly what you want to watch and get personalized recommendations instantly.
                </motion.p>
              </motion.div>
            </motion.div>

            <div className="ai-v2-prompt-block">
              <div className="ai-v2-prompt-block-inner">
              <div className="ai-v2-prompt-shell">
                <span className="ai-v2-search-icon" aria-hidden>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                </span>
                <textarea
                  ref={textareaRef}
                  className="ai-v2-prompt-input"
                  rows={2}
                  placeholder="Describe your perfect movie..."
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value)
                    requestAnimationFrame(resizePromptField)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void handleGenerate()
                    }
                  }}
                  disabled={loading}
                  aria-label="Describe your perfect movie"
                />
                <button
                  type="button"
                  className="ai-v2-generate-btn"
                  onClick={() => void handleGenerate()}
                  disabled={loading}
                >
                  <span className="ai-v2-btn-sparkle" aria-hidden>✦</span>
                  {loading ? 'Generating…' : 'Generate My Picks'}
                </button>
              </div>
              <div className="ai-v2-examples">
                {EXAMPLE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="ai-v2-example-chip"
                    disabled={loading}
                    onClick={() => applyPrompt(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              </div>
            </div>

            <div className="ai-v2-mood-row" role="group" aria-label="Mood presets">
              {MOODS.map((mood) => (
                <button
                  key={mood.key}
                  type="button"
                  className={`ai-v2-mood-card${selectedMood === mood.key ? ' ai-v2-mood-card--active' : ''}`}
                  disabled={loading}
                  onClick={() => selectMood(mood)}
                >
                  <span className="ai-v2-mood-top">
                    <span className="ai-v2-mood-emoji">{mood.emoji}</span>
                    <span className="ai-v2-mood-name">{mood.name}</span>
                  </span>
                  <span className="ai-v2-mood-tags">{mood.tags}</span>
                </button>
              ))}
            </div>

            {loading && (
              <div className="ai-v2-loading" aria-live="polite">
                <span className="ai-v2-loading-ring" aria-hidden />
                <span>Finding your perfect picks…</span>
              </div>
            )}

            {error && !loading ?
              <p className="error-message ai-v2-error" role="alert">{error}</p>
            : null}

            {resultsPanel}

            <div className="ai-v2-watchlist-shell">
            <section className="ai-v2-watchlist" aria-labelledby="ai-watchlist-heading">
              <div className="ai-v2-watchlist-head">
                <span className="ai-v2-watchlist-icon" aria-hidden>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                  </svg>
                </span>
                <div>
                  <h2 id="ai-watchlist-heading" className="ai-v2-watchlist-title">Your Watchlist</h2>
                  <p className="ai-v2-watchlist-sub">Save movies you want to watch later</p>
                </div>
              </div>

              {watchlist.length === 0 ?
                <div className="ai-v2-watchlist-empty">
                  <button type="button" className="ai-v2-add-card" onClick={() => textareaRef.current?.focus()}>
                    <span className="ai-v2-add-plus">+</span>
                    <span className="ai-v2-add-label">Add Movies</span>
                  </button>
                  <div className="ai-v2-empty-art" aria-hidden>
                    <span className="ai-v2-empty-art-glow" />
                    <img
                      className="ai-v2-popcorn-hero"
                      src={popcornCta}
                      alt="Popcorn bucket with clapperboard and film strip"
                      draggable={false}
                    />
                  </div>
                  <p className="ai-v2-empty-text">
                    Your watchlist is empty. Start adding movies you love and watch them anytime.
                  </p>
                </div>
              : <div className="ai-v2-watchlist-grid">
                  {watchlist.map((item) => (
                    <div key={item.movieId || item.title} className="ai-v2-watchlist-item">
                      {item.movieId && watchlistPosters[item.movieId] ?
                        <img
                          className="ai-v2-watchlist-poster"
                          src={POSTER(watchlistPosters[item.movieId])}
                          alt={item.title}
                          loading="lazy"
                        />
                      : <div className="ai-v2-watchlist-poster ai-v2-watchlist-poster--placeholder">
                          <span>{item.title.charAt(0)}</span>
                        </div>}
                      <p className="ai-v2-watchlist-name">{item.title}</p>
                    </div>
                  ))}
                  <button type="button" className="ai-v2-add-card ai-v2-add-card--small" onClick={() => textareaRef.current?.focus()}>
                    <span className="ai-v2-add-plus">+</span>
                    <span className="ai-v2-add-label">Add</span>
                  </button>
                </div>
              }
            </section>
            </div>
          </div>
          </div>

          <aside className="ai-v2-side ai-v2-side--right" aria-hidden>
            {sidePosters.right.map((movie, i) => (
              <div
                key={movie.id || movie.poster_path || `right-${i}`}
                className={`ai-v2-side-poster-wrap ${rightTilts[i]}`}
              >
                <img
                  className="ai-v2-side-poster"
                  src={POSTER_SIDE(movie.poster_path)}
                  alt=""
                  loading="lazy"
                />
              </div>
            ))}
          </aside>
        </div>
      </div>
      </div>
      </div>
    </section>
  )
}

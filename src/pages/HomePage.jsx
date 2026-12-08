import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AIMode from '../components/ai/AIMode'
import Navbar from '../components/browse/Navbar'
import SearchBar from '../components/browse/SearchBar'
import Watchlist from '../components/browse/Watchlist'
import MovieGrid from '../components/movies/MovieGrid'
import TrailerModal from '../components/movies/TrailerModal'
import GalaxyBackground from '../components/shared/GalaxyBackground'
import MotionSection from '../components/shared/MotionSection'
import { enrichRecommendationItems } from '../lib/enrichAiMovies'
import { fetchGroqMovieRecommendations } from '../lib/groq'
import useDebounce from '../hooks/useDebounce'
import useLenisScroll from '../hooks/useLenisScroll'
import useVoiceSearchRecognition from '../hooks/useVoiceSearchRecognition'
import useWatchlist from '../hooks/useWatchlist'
import {
  discoverMovies,
  fetchCast,
  fetchCollection,
  fetchGenres,
  fetchMovieDetails,
  fetchStreamingProviders,
  fetchTopRated,
  fetchTrailer,
  fetchTrending,
  searchMovies,
} from '../lib/tmdb'

const appendedMovieIds = new Set()
const BROWSE_BATCH_SIZE = 12

function mapMovieData(movie, cast, trailerUrl, providers, isMain = false) {
  return { movie, cast, trailerUrl, providers, isMain }
}

async function enrichMovieCard(movie, isMain = false) {
  const [cast, trailerUrl, providers] = await Promise.all([
    fetchCast(movie.id),
    fetchTrailer(movie.id, movie.title),
    fetchStreamingProviders(movie.id),
  ])
  return mapMovieData(movie, cast, trailerUrl, providers, isMain)
}

export default function HomePage({ launchWithAi = false, onBack }) {
  const { watchlist, addToWatchlist, clearWatchlist } = useWatchlist()
  const resultsRef = useRef(null)
  const [movieInput, setMovieInput] = useState('')
  const debouncedInput = useDebounce(movieInput, 300)
  const [suggestions, setSuggestions] = useState([])
  const [currentSuggestion, setCurrentSuggestion] = useState(-1)
  const [genre, setGenre] = useState('')
  const [year, setYear] = useState('')
  const [genres, setGenres] = useState([])
  const [movieCards, setMovieCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resultsLabel, setResultsLabel] = useState('')
  const [isAIMode, setIsAIMode] = useState(Boolean(launchWithAi))
  const { scrollTo } = useLenisScroll({ enabled: !isAIMode })
  const [aiResults, setAiResults] = useState([])
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [modal, setModal] = useState({
    open: false,
    title: '',
    trailerUrl: '',
  })

  const genreMap = useMemo(() => new Map(genres.map((item) => [item.id, item.name])), [genres])

  const years = useMemo(() => {
    const list = []
    for (let y = new Date().getFullYear(); y >= 1980; y -= 1) {
      list.push(y)
    }
    return list
  }, [])

  const scrollToResults = useCallback(() => {
    requestAnimationFrame(() => {
      if (!resultsRef.current) return
      const topbar = document.querySelector('.navbar-topbar--sticky')
      const topInset = topbar?.getBoundingClientRect().height ?? 72
      scrollTo(resultsRef.current, { offset: -(topInset + 16) })
    })
  }, [scrollTo])

  const navbarCompact =
    movieCards.length > 0 || Boolean(resultsLabel) || loading

  useEffect(() => {
    async function loadGenres() {
      try {
        const data = await fetchGenres()
        setGenres(data.genres || [])
      } catch (fetchError) {
        console.error('Genres fetch error:', fetchError)
        setError('Failed to load genres. Please try again.')
      }
    }
    loadGenres()
  }, [])

  useEffect(() => {
    async function loadSuggestions() {
      setCurrentSuggestion(-1)
      if (debouncedInput.trim().length < 2) {
        setSuggestions([])
        return
      }

      try {
        const data = await searchMovies(debouncedInput)
        const matches = (data.results || [])
          .filter((movie) =>
            movie.title.toLowerCase().includes(debouncedInput.toLowerCase()),
          )
          .slice(0, 15)
        setSuggestions(matches)
      } catch (suggestionError) {
        console.error('Suggestions Error:', suggestionError)
      }
    }

    loadSuggestions()
  }, [debouncedInput])

  const loadCardsFromMovies = useCallback(async (movies, label, isMain = false) => {
    appendedMovieIds.clear()
    const picks = movies.slice(0, BROWSE_BATCH_SIZE)
    const cards = await Promise.all(
      picks.map((movie, index) => enrichMovieCard(movie, isMain && index === 0)),
    )
    setMovieCards(cards)
    setResultsLabel(label)
    if (cards.length === 0) {
      setError('No movies matched this filter. Try another option.')
    }
    scrollToResults()
  }, [scrollToResults])

  useEffect(() => {
    async function loadFilteredMovies() {
      if (!genre && !year) return
      setLoading(true)
      setError('')

      try {
        const data = await discoverMovies(genre, year)
        const movies = (data.results || []).filter((movie) => movie.poster_path)
        await loadCardsFromMovies(
          movies,
          genre || year ? 'Filtered picks' : '',
        )
      } catch (fetchError) {
        console.error('Filtered movies error:', fetchError)
        setError('Unable to load filtered movies right now.')
        setMovieCards([])
      } finally {
        setLoading(false)
      }
    }

    loadFilteredMovies()
  }, [genre, year, loadCardsFromMovies])

  const searchMovie = useCallback(
    async (overrideQuery) => {
      const trimmedOverride =
        typeof overrideQuery === 'string' ? overrideQuery.trim() : ''
      const inputTrimmed = typeof movieInput === 'string' ? movieInput.trim() : ''
      const query = trimmedOverride || inputTrimmed

      if (!query) {
        setError('Type or speak a movie title to search.')
        return
      }

      setLoading(true)
      setError('')
      setResultsLabel('')

      try {
        appendedMovieIds.clear()
        setMovieCards([])
        const data = await searchMovies(query, year)
        const movie = (data.results || []).find((item) =>
          genre ? item.genre_ids?.includes(Number(genre)) : true,
        )
        if (!movie) {
          setError('No movie found for that search.')
          setMovieCards([])
          return
        }

        const details = await fetchMovieDetails(movie.id)
        const baseCast = await fetchCast(movie.id)
        const trailerUrl = await fetchTrailer(movie.id, movie.title)
        const providers = await fetchStreamingProviders(movie.id)

        const cards = [mapMovieData(movie, baseCast, trailerUrl, providers, true)]
        appendedMovieIds.add(movie.id)

        if (details.belongs_to_collection) {
          const collectionData = await fetchCollection(details.belongs_to_collection.id)
          const uniqueParts = (collectionData.parts || [])
            .filter((part) => part.id !== movie.id)
            .sort((a, b) => new Date(a.release_date) - new Date(b.release_date))

          for (const part of uniqueParts.slice(0, 8)) {
            if (appendedMovieIds.has(part.id)) continue
            appendedMovieIds.add(part.id)
            cards.push(await enrichMovieCard(part))
          }
        }

        setMovieCards(cards)
        setResultsLabel(`Results for “${movie.title}”`)
        scrollToResults()
      } catch (fetchError) {
        console.error('Search movie error:', fetchError)
        setError('Could not fetch movie details. Please try again.')
        setMovieCards([])
      } finally {
        setLoading(false)
      }
    },
    [movieInput, year, genre, scrollToResults],
  )

  const speechLang =
    typeof navigator !== 'undefined' &&
    navigator.language?.toLowerCase().startsWith('en') ?
      navigator.language
    : 'en-IN'

  const { listening: voiceListening, liveLine: voiceLiveLine, toggleListening: onVoiceToggle } =
    useVoiceSearchRecognition({
      lang: speechLang,
      onFinal: (text) => {
        const t = text.trim()
        if (!t) return
        setMovieInput(t)
        void searchMovie(t)
      },
      onError: (err) => {
        const msg = err instanceof Error ? err.message : 'Voice search could not run.'
        setError(msg)
      },
    })

  const loadMovieSet = useCallback(
    async (loader, label, { recentOnly = false } = {}) => {
      setLoading(true)
      setError('')
      setResultsLabel('')

      try {
        const data = await loader()
        let movies = (data.results || []).filter((movie) => movie.poster_path)

        if (recentOnly) {
          movies = movies.filter(
            (item) => Number(item.release_date?.split('-')[0]) >= 2000,
          )
        }

        if (movies.length === 0) {
          setMovieCards([])
          setError('No movies found for this list right now.')
          return
        }

        await loadCardsFromMovies(movies, label)
      } catch (fetchError) {
        console.error('Movie list load error:', fetchError)
        setError('Unable to load movie list. Please retry.')
        setMovieCards([])
      } finally {
        setLoading(false)
      }
    },
    [loadCardsFromMovies],
  )

  function handleNavigateSuggestions(event) {
    if (!suggestions.length) return
    if (event.key === 'ArrowDown') {
      setCurrentSuggestion((prev) => (prev + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      setCurrentSuggestion((prev) => (prev - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && currentSuggestion > -1) {
      event.preventDefault()
      handleSuggestionClick(suggestions[currentSuggestion])
    }
  }

  function handleSuggestionClick(movie) {
    const title = movie.title
    setMovieInput(title)
    setSuggestions([])
    void searchMovie(title)
  }

  async function handleAiRecommend(userPrompt) {
    if (!userPrompt) {
      setAiError('Describe what you feel like watching first.')
      return
    }

    setAiLoading(true)
    setAiError('')
    setAiResults([])

    try {
      const aiItems = await fetchGroqMovieRecommendations(userPrompt)
      const enriched = await enrichRecommendationItems(aiItems)
      setAiResults(enriched)
      if (enriched.length === 0) {
        setAiError('Could not match AI picks on TMDB. Try different wording.')
      }
    } catch (aiErr) {
      const msg = aiErr instanceof Error ? aiErr.message : String(aiErr)
      setAiError(msg)
    } finally {
      setAiLoading(false)
    }
  }

  function handleExitAIMode() {
    setIsAIMode(false)
    setAiError('')
    setAiResults([])
    setAiLoading(false)
  }

  function handleTryAnotherAIMood() {
    setAiResults([])
    setAiError('')
  }

  return (
    <div
      className={`app-shell min-h-screen${isAIMode ? ' app-shell--ai-mode' : ' flex flex-col'}`}
    >
      <GalaxyBackground />
      {!isAIMode ?
        <Navbar
          onBack={onBack}
          onOpenAIMode={() => {
            setIsAIMode(true)
            setAiError('')
          }}
          showAIModeButton
          compact={navbarCompact}
        />
      : null}

      <AnimatePresence mode="wait" initial={false}>
        {!isAIMode ?
          <motion.div
            key="normal-mode"
            className="mode-panel mode-panel--normal"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container content-shell">
              <MotionSection as="div" delay={0} y={18}>
                <SearchBar
                  movieInput={movieInput}
                  setMovieInput={setMovieInput}
                  suggestions={suggestions}
                  currentSuggestion={currentSuggestion}
                  onSuggestionClick={handleSuggestionClick}
                  onNavigateSuggestions={handleNavigateSuggestions}
                  voiceListening={voiceListening}
                  voiceLiveLine={voiceLiveLine}
                  onVoiceToggle={onVoiceToggle}
                  genres={genres}
                  genre={genre}
                  onGenreChange={setGenre}
                  year={year}
                  onYearChange={setYear}
                  years={years}
                  onSearch={() => void searchMovie()}
                  onTrending={() => loadMovieSet(fetchTrending, 'Trending now', { recentOnly: true })}
                  onTopRated={() => loadMovieSet(fetchTopRated, 'Top rated')}
                />
              </MotionSection>

              <div ref={resultsRef} id="browse-results" className="browse-results-section">
                {resultsLabel ?
                  <h2 className="browse-results-heading">{resultsLabel}</h2>
                : null}
                <MovieGrid
                  items={movieCards}
                  genreMap={genreMap}
                  onAddToWatchlist={addToWatchlist}
                  onOpenTrailer={(title, trailerUrl) =>
                    setModal({ open: true, title, trailerUrl })
                  }
                />
                {loading ?
                  <div className="status-panel">
                    <div className="spinner" />
                    <p>Loading movies...</p>
                  </div>
                : null}
                {!loading && error ?
                  <p className="error-message">{error}</p>
                : null}
                {!loading && !error && movieCards.length === 0 ?
                  <p className="browse-results-empty">
                    Search a title, try Trending / Top Rated, or use the genre filters above.
                  </p>
                : null}
              </div>

              <MotionSection as="div" delay={0.035} y={20}>
                <Watchlist
                  watchlist={watchlist}
                  onClear={clearWatchlist}
                  onExploreMovies={() => loadMovieSet(fetchTrending, 'Trending now', { recentOnly: true })}
                />
              </MotionSection>
            </div>
          </motion.div>
        : <motion.div
            key="ai-mode"
            className="mode-panel mode-panel--ai flex min-h-0 w-full flex-1 flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <AIMode
              genreMap={genreMap}
              aiResults={aiResults}
              loading={aiLoading}
              error={aiError}
              watchlist={watchlist}
              onBack={handleExitAIMode}
              onTryAnother={handleTryAnotherAIMood}
              onRecommend={handleAiRecommend}
              onAddToWatchlist={addToWatchlist}
              onOpenTrailer={(title, trailerUrl) =>
                setModal({ open: true, title, trailerUrl })
              }
            />
          </motion.div>
        }
      </AnimatePresence>

      <TrailerModal
        isOpen={modal.open}
        title={modal.title}
        trailerUrl={modal.trailerUrl}
        onClose={() => setModal({ open: false, title: '', trailerUrl: '' })}
      />
    </div>
  )
}

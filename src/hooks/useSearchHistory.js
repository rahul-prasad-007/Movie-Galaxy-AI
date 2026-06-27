import { useCallback, useState } from 'react'

const HISTORY_KEY = 'movieGalaxy_searchHistory'
const EXPLORED_KEY = 'movieGalaxy_exploredGenres'
const MAX_ENTRIES = 45
const MAX_EXPLORED = 25

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .map((entry) =>
        typeof entry === 'object' && entry ?
          {
            id: Number(entry.id) || null,
            title: String(entry.title || ''),
            genreIds: Array.isArray(entry.genreIds) ?
              entry.genreIds.map(Number).filter(Boolean)
            : [],
            at: typeof entry.at === 'number' ? entry.at : Date.now(),
          }
        : null,
      )
      .filter(Boolean)
  } catch {
    return []
  }
}

function loadExploredGenres() {
  try {
    const raw = JSON.parse(localStorage.getItem(EXPLORED_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return [...new Set(raw.map((gid) => Number(gid)).filter(Boolean))].slice(0, MAX_EXPLORED)
  } catch {
    return []
  }
}

export default function useSearchHistory() {
  const [searchedMovies, setSearchedMovies] = useState(loadHistory)
  const [exploredGenreIds, setExploredGenreIds] = useState(loadExploredGenres)

  const recordSearchedMovie = useCallback((movie) => {
    if (!movie?.id || !movie.title) return
    const genreIds = [...new Set(movie.genre_ids || [])].filter(Boolean)
    const entry = {
      id: Number(movie.id),
      title: String(movie.title),
      genreIds,
      at: Date.now(),
    }

    setSearchedMovies((prev) => {
      const next = [entry, ...prev.filter((s) => s.id !== entry.id)].slice(0, MAX_ENTRIES)
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const recordExploredGenre = useCallback((genreId) => {
    const id = Number(genreId)
    if (!id) return

    setExploredGenreIds((prev) => {
      const next = [...new Set([id, ...prev.filter((x) => x !== id)])].slice(0, MAX_EXPLORED)
      localStorage.setItem(EXPLORED_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clearSignals = useCallback(() => {
    localStorage.removeItem(HISTORY_KEY)
    localStorage.removeItem(EXPLORED_KEY)
    setSearchedMovies([])
    setExploredGenreIds([])
  }, [])

  return {
    searchedMovies,
    exploredGenreIds,
    recordSearchedMovie,
    recordExploredGenre,
    clearSignals,
  }
}

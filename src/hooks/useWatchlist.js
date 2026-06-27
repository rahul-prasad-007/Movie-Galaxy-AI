import { useState } from 'react'

const WATCHLIST_KEY = 'watchlist'

/** @returns {{ title: string, movieId: number | null, genreIds: number[], voteAverage: number | null }[]} */
export function normalizeWatchlistState(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map((entry) =>
    typeof entry === 'string' ?
      {
        title: entry.trim(),
        movieId: null,
        genreIds: [],
        voteAverage: null,
      }
    : {
        title: String(entry?.title || '').trim(),
        movieId:
          typeof entry?.movieId === 'number' ? entry.movieId
          : typeof entry?.id === 'number' ?
            entry.id
          : null,
        genreIds: [
          ...new Set([
            ...(entry?.genreIds || entry?.genre_ids || []).map(Number),
            ...(Array.isArray(entry?.genres) ?
              entry.genres.map((g) => Number(g?.id)).filter(Boolean)
            : []),
          ]),
        ].filter(Boolean),
        voteAverage:
          typeof entry?.voteAverage === 'number' ?
            entry.voteAverage
          : typeof entry?.vote_average === 'number' ?
            entry.vote_average
          : null,
      },
  )
}

export default function useWatchlist() {
  const [watchlist, setWatchlist] = useState(() =>
    normalizeWatchlistState(JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]')),
  )

  const persist = (next) => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next))
    setWatchlist(next)
  }

  /**
   * @param movieLike TMDB-ish { id?, title?, genre_ids?[] } | string (legacy title)
   */
  const addToWatchlist = (movieLike) => {
    const normalizedRow =
      typeof movieLike === 'string' ?
        {
          title: movieLike.trim(),
          movieId: null,
          genreIds: [],
        }
      : {
          title: String(movieLike?.title || '').trim(),
          movieId: typeof movieLike?.id === 'number' ? movieLike.id : null,
          genreIds: [
            ...new Set([
              ...(movieLike?.genre_ids || movieLike?.genreIds || []).map(Number),
              ...(Array.isArray(movieLike?.genres) ?
                movieLike.genres.map((g) => Number(g?.id)).filter(Boolean)
              : []),
            ]),
          ].filter(Boolean),
          voteAverage:
            typeof movieLike?.vote_average === 'number' ?
              movieLike.vote_average
            : typeof movieLike?.voteAverage === 'number' ?
              movieLike.voteAverage
            : null,
        }

    if (!normalizedRow.title) return

    const duplicates = watchlist.some(
      (w) =>
        (normalizedRow.movieId != null &&
          w.movieId != null &&
          w.movieId === normalizedRow.movieId) ||
        w.title.toLowerCase() === normalizedRow.title.toLowerCase(),
    )
    if (duplicates) return

    persist([...watchlist, normalizedRow])
  }

  const clearWatchlist = () => {
    localStorage.removeItem(WATCHLIST_KEY)
    setWatchlist([])
  }

  return { watchlist, addToWatchlist, clearWatchlist }
}

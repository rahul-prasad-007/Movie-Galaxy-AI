import { searchMovies } from './tmdb'

const SEARCH_WEIGHT = 3
const WATCH_WEIGHT = 2
const FILTER_EXPLORE_WEIGHT = 2

export function normalizeWatchlistEntries(entries) {
  if (!Array.isArray(entries)) return []
  return entries.map((entry) => {
    if (typeof entry === 'string') {
      return { title: entry.trim(), movieId: null, genreIds: [] }
    }
    return {
      title: String(entry?.title || '').trim(),
      movieId:
        typeof entry?.movieId === 'number' ? entry.movieId
        : typeof entry?.id === 'number' ?
          entry.id
        : null,
      genreIds: [...new Set((entry?.genreIds || entry?.genre_ids || []).map(Number).filter(Boolean))],
    }
  })
}

export function displayWatchlistTitle(entry) {
  return typeof entry === 'string' ? entry : entry?.title || ''
}

export function buildGenreScores(searchedMovies, watchlistNormalized, exploredGenreIds) {
  const scores = new Map()

  for (const row of searchedMovies || []) {
    for (const gid of row.genreIds || []) {
      scores.set(gid, (scores.get(gid) || 0) + SEARCH_WEIGHT)
    }
  }

  for (const row of watchlistNormalized || []) {
    for (const gid of row.genreIds || []) {
      scores.set(gid, (scores.get(gid) || 0) + WATCH_WEIGHT)
    }
  }

  for (const gid of exploredGenreIds || []) {
    scores.set(gid, (scores.get(gid) || 0) + FILTER_EXPLORE_WEIGHT)
  }

  const rankedGenreIds = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  return { scores, rankedGenreIds }
}

export async function enrichWatchlistGenreHints(entries, limit = 8) {
  const normalized = normalizeWatchlistEntries(entries)
  const out = []
  let lookups = 0

  for (const row of normalized) {
    const hasGenre = (row.genreIds || []).length > 0

    if (hasGenre || !row.title) {
      out.push(row)
      continue
    }

    if (lookups >= limit) {
      out.push(row)
      continue
    }

    lookups += 1
    try {
      const data = await searchMovies(row.title)
      const titleLc = row.title.toLowerCase()
      const hit =
        data.results?.find((m) => m.title?.toLowerCase() === titleLc) ??
        data.results?.[0]

      if (hit) {
        out.push({
          ...row,
          movieId: Number(hit.id) || row.movieId,
          genreIds: [...new Set([...(hit.genre_ids || []), ...(row.genreIds || [])])].filter(Boolean),
        })
      } else {
        out.push(row)
      }
    } catch {
      out.push(row)
    }
  }

  return out
}

export function collectExcludeMovieIds(searchedMovies, watchlistEnriched = []) {
  const ids = new Set()
  for (const row of searchedMovies || []) {
    if (row.id) ids.add(row.id)
  }
  for (const row of watchlistEnriched || []) {
    if (row.movieId) ids.add(Number(row.movieId))
  }
  return ids
}

export function dedupeDiscoverResults(rows) {
  const seen = new Set()
  return (rows || []).filter((m) => {
    if (!m?.id || seen.has(m.id)) return false
    seen.add(m.id)
    return true
  })
}

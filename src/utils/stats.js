import { buildGenreScores, normalizeWatchlistEntries } from './personalization'

export function computeUserStats(genreMap, watchlist, searchedMovies, exploredGenreIds) {
  const wlNorm = normalizeWatchlistEntries(watchlist)
  const { rankedGenreIds } = buildGenreScores(
    searchedMovies || [],
    wlNorm,
    exploredGenreIds || [],
  )

  const favoriteGenre =
    rankedGenreIds.length > 0 ? genreMap.get(rankedGenreIds[0]) || null : null

  const totalSaved = Array.isArray(watchlist) ? watchlist.length : 0

  const ratings = []
  for (const entry of watchlist || []) {
    if (typeof entry === 'string') continue
    const r =
      typeof entry?.voteAverage === 'number' ?
        entry.voteAverage
      : typeof entry?.vote_average === 'number' ?
        entry.vote_average
      : null
    if (typeof r === 'number' && !Number.isNaN(r)) ratings.push(r)
  }

  const avgRating =
    ratings.length > 0 ?
      ratings.reduce((acc, n) => acc + n, 0) / ratings.length
    : null

  return {
    favoriteGenre,
    totalSaved,
    avgRating,
    ratedCount: ratings.length,
  }
}

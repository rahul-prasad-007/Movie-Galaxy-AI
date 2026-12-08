import {
  fetchCast,
  fetchMovieDetails,
  fetchStreamingProviders,
  fetchTrailer,
  searchMovies,
} from './tmdb'

function pickMovieFromResults(results, preferredYearDigits) {
  if (!results?.length) return null
  const y = preferredYearDigits ? Number(preferredYearDigits) : NaN
  if (!Number.isNaN(y)) {
    const match = results.find((m) => Number(m.release_date?.split('-')[0]) === y)
    if (match) return match
  }
  return results[0]
}

export async function enrichRecommendationItems(aiItems) {
  const enriched = []
  const seenIds = new Set()

  for (const { title, year, reason } of aiItems) {
    const yearDigits = String(year || '').replace(/\D/g, '').slice(0, 4)
    const query = title.trim()
    if (!query) continue

    const searchData = await searchMovies(query, yearDigits || '')
    const picked = pickMovieFromResults(searchData.results || [], yearDigits)
    if (!picked) continue

    const detail = await fetchMovieDetails(picked.id)
    if (seenIds.has(detail.id)) continue
    seenIds.add(detail.id)
    const cast = await fetchCast(detail.id)
    const trailerUrl = await fetchTrailer(detail.id, detail.title || detail.original_title || query)
    const providers = await fetchStreamingProviders(detail.id)

    enriched.push({
      movie: detail,
      cast,
      trailerUrl,
      providers,
      aiRecommended: true,
      aiReason: reason,
      isMain: false,
    })
  }

  return enriched
}

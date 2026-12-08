const API_KEY = '76a6aafa14d427cb60aea6edb019f420'
const BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

/** @param {string} posterPath TMDB poster path (e.g. /abc.jpg) */
export function tmdbPosterUrl(posterPath, size = 'w500') {
  if (!posterPath) return null
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`
}

export async function fetchJson(path, params = {}) {
  const search = new URLSearchParams({ api_key: API_KEY, ...params })
  const response = await fetch(`${BASE_URL}${path}?${search.toString()}`)
  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`)
  }
  const data = await response.json()
  if (data.success === false) {
    throw new Error(data.status_message || 'TMDB request failed')
  }
  return data
}

export async function searchMovies(query, year = '') {
  return fetchJson('/search/movie', { query, year })
}

export async function fetchMovieDetails(movieId) {
  return fetchJson(`/movie/${movieId}`)
}

export async function fetchCollection(collectionId) {
  return fetchJson(`/collection/${collectionId}`)
}

export async function fetchTrending() {
  return fetchJson('/trending/movie/day')
}

export async function fetchTopRated() {
  return fetchJson('/movie/top_rated')
}

export async function fetchDiscoverPopular(page = 1) {
  return fetchJson('/discover/movie', {
    sort_by: 'popularity.desc',
    'vote_count.gte': 150,
    page: String(page),
  })
}

export async function fetchGenres() {
  return fetchJson('/genre/movie/list')
}

export async function discoverMovies(genre, year) {
  const params = {
    sort_by: 'popularity.desc',
    include_adult: false,
  }
  if (genre) params.with_genres = genre
  if (year) params.primary_release_year = year
  return fetchJson('/discover/movie', params)
}

/** OR-separated genre IDs — personalized discover (neon-friendly defaults). */
export async function discoverMoviesForYou(genreIds, page = 1) {
  if (!genreIds?.length) {
    return { results: [], total_pages: 0 }
  }

  const with_genres = genreIds
    .map(Number)
    .filter(Boolean)
    .slice(0, 10)
    .join('|')

  return fetchJson('/discover/movie', {
    with_genres,
    sort_by: 'popularity.desc',
    'vote_average.gte': 6.4,
    'vote_count.gte': 140,
    page,
    include_adult: false,
  })
}

export async function fetchCast(movieId) {
  const data = await fetchJson(`/movie/${movieId}/credits`)
  return (data.cast || []).slice(0, 5)
}

export async function fetchTrailer(movieId, movieTitle) {
  try {
    const data = await fetchJson(`/movie/${movieId}/videos`)
    const trailer = (data.results || []).find(
      (video) => video.type === 'Trailer' && video.site === 'YouTube',
    )
    if (trailer) {
      return `https://www.youtube.com/embed/${trailer.key}`
    }
  } catch (error) {
    console.error('Trailer fetch error:', error)
  }

  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${movieTitle} official trailer`,
  )}`
}

export async function fetchStreamingProviders(movieId) {
  const fallbackPlatforms = [
    { name: 'Amazon Prime' },
    { name: 'Netflix' },
    { name: 'Disney+ Hotstar' },
    { name: 'YouTube' },
    { name: 'JioCinema' },
  ]

  try {
    const data = await fetchJson(`/movie/${movieId}/watch/providers`)
    for (const region of ['IN', 'US']) {
      const providers = data.results?.[region]?.flatrate
      if (providers?.length) {
        return providers.map((provider) => ({ name: provider.provider_name }))
      }
    }
    return fallbackPlatforms
  } catch (error) {
    console.error('Streaming provider error:', error)
    return fallbackPlatforms
  }
}

import { memo } from 'react'
import MovieCard from './MovieCard'

function ForYouStrip({
  items,
  genreMap,
  rankedLabels = [],
  loading,
  onAddToWatchlist,
  onOpenTrailer,
}) {
  const hasGenreProfile = rankedLabels.length > 0
  const hasCards = Boolean(items?.length)
  const showEmptyGuide = !hasCards && !hasGenreProfile
  const showProfileHint = !hasCards && hasGenreProfile
  const showNoMatches = !loading && hasGenreProfile && !hasCards

  return (
    <div className="galaxy-panel galaxy-panel--for-you">
      <div className="galaxy-panel__inner">
        <section className="for-you-section" aria-labelledby="for-you-heading">
          <div className="for-you-header">
            <p className="section-eyebrow">Personalized picks</p>
            <h2 id="for-you-heading" className="for-you-title">
              <span className="for-you-title-text">For You</span>
              <span className="for-you-title-icon" aria-hidden>
                🔥
              </span>
            </h2>
          </div>

          {!hasCards ?
            <div className="for-you-status-panel">
              {loading ?
                <div className="for-you-loading" role="status" aria-live="polite">
                  <div className="spinner for-you-spinner" />
                  <span>Curating picks…</span>
                </div>
              : null}

              {showEmptyGuide ?
                <p className="for-you-empty section-desc">
                  Search a movie, tap Trending / Top Rated, use genre filters, or save titles —
                  picks appear here tuned to those signals.
                </p>
              : null}

              {showProfileHint ?
                <p className="for-you-hint section-desc">
                  Personalized from searches, genre filters, and your watchlist.{' '}
                  <span className="for-you-tags">Signals: {rankedLabels.join(' · ')}</span>
                </p>
              : null}

              {showNoMatches ?
                <p className="for-you-fallback section-desc">
                  No fresh matches momentarily — tweak filters or browse again.
                </p>
              : null}
            </div>
          : null}

          {!loading && hasCards ?
            <div className="for-you-rail" tabIndex={0} role="region" aria-label="Personalized movie picks">
              {items.map((item) => (
                <div key={item.movie.id} className="for-you-rail__card">
                  <MovieCard
                    movie={item.movie}
                    cast={item.cast || []}
                    trailerUrl={item.trailerUrl}
                    providers={item.providers || []}
                    genreMap={genreMap}
                    onAddToWatchlist={onAddToWatchlist}
                    onOpenTrailer={onOpenTrailer}
                    isMain={false}
                    variant="rail"
                  />
                </div>
              ))}
            </div>
          : null}
        </section>
      </div>
    </div>
  )
}

export default memo(ForYouStrip)

import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { computeUserStats } from '../utils/stats'

const listVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.04 },
  },
}

function StatTile({ icon, label, value, hint, accent }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.article
      role="listitem"
      className={`stats-tile stats-tile--${accent}`}
      variants={{
        hidden: { opacity: 0, y: prefersReduced ? 0 : 14 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: prefersReduced ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      whileHover={prefersReduced ? undefined : { y: -3, transition: { duration: 0.22 } }}
    >
      <span className="stats-tile-icon" aria-hidden>
        {icon}
      </span>
      <div className="stats-tile-body">
        <p className="stats-tile-label mono-hint">{label}</p>
        <p className="stats-tile-value">{value}</p>
        {hint ?
          <p className="stats-tile-hint mono-hint">{hint}</p>
        : null}
      </div>
      <span className="stats-tile-shine" aria-hidden />
    </motion.article>
  )
}

export default function StatsDashboard({
  genreMap,
  watchlist,
  searchedMovies,
  exploredGenreIds,
}) {
  const stats = useMemo(
    () => computeUserStats(genreMap, watchlist, searchedMovies, exploredGenreIds),
    [genreMap, watchlist, searchedMovies, exploredGenreIds],
  )

  const { favoriteGenre, totalSaved, avgRating, ratedCount } = stats

  const favoriteDisplay =
    favoriteGenre || 'Add searches & saves'
  const avgDisplay =
    avgRating != null && ratedCount > 0 ?
      `${avgRating.toFixed(1)} / 10`
    : 'Save rated titles'

  const avgHint =
    avgRating != null && ratedCount > 0 ?
      `${ratedCount} with TMDB score`
    : 'New saves capture rating'

  return (
    <div className="galaxy-panel galaxy-panel--stats">
      <div className="galaxy-panel__inner">
        <section className="stats-dashboard" aria-labelledby="stats-dashboard-heading">
          <div className="stats-dashboard-header">
            <p className="section-eyebrow section-eyebrow--stats">Taste snapshot</p>
            <h2 id="stats-dashboard-heading" className="stats-dashboard-title">
              <span className="stats-dashboard-title-text">Your orbit</span>
              <span className="stats-dashboard-title-icon" aria-hidden>
                ✨
              </span>
            </h2>
            <p className="stats-dashboard-sub section-desc">
              Quick snapshot from your taste signals & watchlist.
            </p>
          </div>

          <motion.div
            className="stats-dashboard-grid"
            role="list"
            variants={listVariants}
            initial="hidden"
            animate="show"
          >
            <StatTile
              accent="violet"
              icon="🎭"
              label="Favorite genre"
              value={favoriteDisplay}
              hint={favoriteGenre ? 'From searches, filters & list' : null}
            />
            <StatTile
              accent="cyan"
              icon="📌"
              label="Saved titles"
              value={String(totalSaved)}
              hint={
                totalSaved === 0 ?
                  'Heart a movie to count it here'
                : `${totalSaved} ${totalSaved === 1 ? 'title' : 'titles'} saved`
              }
            />
            <StatTile
              accent="gold"
              icon="⭐"
              label="Avg. TMDB rating"
              value={avgDisplay}
              hint={avgHint}
            />
          </motion.div>
        </section>
      </div>
    </div>
  )
}

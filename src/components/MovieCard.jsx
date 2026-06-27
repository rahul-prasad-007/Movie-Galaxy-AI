import TypingReason from './TypingReason'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const iconMap = {
  Netflix: '🍿',
  'Amazon Prime': '📦',
  'Disney+ Hotstar': '🧞‍♂️',
  YouTube: '▶️',
  JioCinema: '🎥',
}

export default function MovieCard({
  movie,
  cast,
  trailerUrl,
  providers,
  genreMap,
  onAddToWatchlist,
  onOpenTrailer,
  isMain,
  variant = 'normal', // 'normal' | 'ai' | 'rail'
  aiReason = '',
  typingReasonDelay = 0,
  enableTypingReason = false,
}) {
  const prefersReduced = useReducedMotion()
  const isAiVariant = variant === 'ai'
  const isRailVariant = variant === 'rail'
  const genreNames = [
    ...(movie.genre_ids || []).map((id) => genreMap.get(id)),
    ...((movie.genres || []).map((genre) => genre.name)),
  ].filter(Boolean)
  const shortGenres = genreNames.slice(0, 2)
  const rating =
    typeof movie.vote_average === 'number' ?
      movie.vote_average.toFixed(1)
    : movie.vote_average || 'N/A'
  const posterSrc =
    movie.poster_path ?
      `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : ''
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const smoothRotateX = useSpring(rotateX, { stiffness: 170, damping: 22, mass: 0.5 })
  const smoothRotateY = useSpring(rotateY, { stiffness: 170, damping: 22, mass: 0.5 })

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    rotateY.set((px - 0.5) * 8)
    rotateX.set((0.5 - py) * 8)
  }

  function resetTilt() {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.article
      className={`movie-card ai-card-motion ${isMain ? 'highlighted-main' : ''} ${
        isAiVariant ? 'movie-card-ai' : ''
      } ${isRailVariant ? 'movie-card-rail' : ''}`}
      onMouseMove={prefersReduced || isRailVariant ? undefined : handlePointerMove}
      onMouseLeave={prefersReduced || isRailVariant ? undefined : resetTilt}
      style={
        prefersReduced || isRailVariant ?
          undefined
        : {
            rotateX: smoothRotateX,
            rotateY: smoothRotateY,
            transformPerspective: 1000,
            willChange: 'transform',
          }
      }
      whileHover={
        prefersReduced || isRailVariant ? undefined : { scale: 1.026 }
      }
      transition={
        prefersReduced ?
          { duration: 0 }
        : { type: 'spring', stiffness: 280, damping: 24, mass: 0.48 }
      }
    >
      {isAiVariant && (
        <div className="ai-recommended-badge">✨ AI Recommended</div>
      )}

      <div className="movie-poster-wrap">
        {posterSrc ?
          <img src={posterSrc} alt={`${movie.title} poster`} />
        : <div className="poster-placeholder">{movie.title?.charAt(0) || '?'}</div>}
        <button
          type="button"
          className="card-play-btn"
          onClick={() => onOpenTrailer(movie.title, trailerUrl)}
          aria-label={`Play trailer for ${movie.title}`}
        >
          ▶
        </button>
        <div className="movie-hover-overlay">
          <div className="movie-overlay-meta">
            <span>⭐ {rating}</span>
            <span>🎭 {shortGenres.join(' / ') || 'Curated picks'}</span>
          </div>
          <div className="movie-overlay-actions">
            <button
              type="button"
              className="overlay-btn"
              onClick={() => onOpenTrailer(movie.title, trailerUrl)}
            >
              ▶ Watch Trailer
            </button>
            <button
              type="button"
              className="overlay-btn overlay-btn--watchlist"
              onClick={() => onAddToWatchlist(movie)}
            >
              ❤️ Add to Watchlist
            </button>
          </div>
        </div>
      </div>

      <h2>{movie.title}</h2>

      <span className="highlight">
        🗓 Year: {movie.release_date?.split('-')[0] || 'N/A'}
      </span>

      <span className="highlight">
        ⭐ Rating: {rating}
      </span>

      {isAiVariant && aiReason && enableTypingReason && (
        <TypingReason
          key={`${movie.id}-${aiReason}`}
          text={aiReason}
          startDelayMs={typingReasonDelay}
        />
      )}
      {isAiVariant && aiReason && !enableTypingReason && (
        <p className="ai-reason">
          💬 <span>{aiReason}</span>
        </p>
      )}

      {!isAiVariant && genreNames.length > 0 && !isRailVariant && (
        <div className="genres">
          {genreNames.map((genre) => (
            <span key={genre}>{genre}</span>
          ))}
        </div>
      )}

      <button type="button" onClick={() => onAddToWatchlist(movie)}>
        ➕ Add to Watchlist
      </button>

      {!isAiVariant && !isRailVariant && cast?.length > 0 && (
        <div className="actors">
          {cast.map((actor) => (
            <div key={`${movie.id}-${actor.id}`} className="actor-card">
              {actor.profile_path ?
                <img
                  src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                  alt={actor.name || ''}
                />
              : <div className="actor-placeholder">?</div>}
              <p>{actor.name}</p>
              <small>{actor.character}</small>
            </div>
          ))}
        </div>
      )}

      {!isAiVariant && !isRailVariant && providers?.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ color: 'var(--accent2)' }} className="font-sans">
            📺 Available On
          </h3>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '20px',
              flexWrap: 'wrap',
            }}
          >
            {providers.map((provider) => (
              <div
                key={`${movie.id}-${provider.name}`}
                className="neon-icon"
                title={provider.name}
              >
                <div>{iconMap[provider.name] || '📺'}</div>
                <div style={{ fontSize: '0.75rem', marginTop: '5px' }}>
                  {provider.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </motion.article>
  )
}

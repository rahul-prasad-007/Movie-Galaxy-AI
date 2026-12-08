import { motion, useReducedMotion } from 'framer-motion'
import MovieCard from './MovieCard'

const listVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const listVariantsAi = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.11, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
}

const aiSlideVariants = {
  hidden: { opacity: 0, y: 36 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function MovieGrid({
  animated = false,
  slideUpAi = false,
  items,
  genreMap,
  onAddToWatchlist,
  onOpenTrailer,
}) {
  const prefersReduced = useReducedMotion()
  const variants = slideUpAi ? aiSlideVariants : itemVariants
  const listRootVariants = slideUpAi ? listVariantsAi : listVariants
  const listVariantsLive =
    prefersReduced ?
      {
        hidden: { opacity: 1 },
        show: { opacity: 1, transition: { duration: 0 } },
      }
    : listRootVariants
  const itemVariantsLive =
    prefersReduced ?
      {
        hidden: { opacity: 1, y: 0 },
        show: { opacity: 1, y: 0, transition: { duration: 0 } },
      }
    : variants

  if (animated) {
    return (
      <motion.section
        className="movie-grid movie-grid-ai"
        variants={listVariantsLive}
        initial={prefersReduced ? false : 'hidden'}
        animate="show"
      >
        {items.map((item, index) => (
          <motion.div key={item.movie.id} variants={itemVariantsLive}>
            <MovieCard
              movie={item.movie}
              cast={item.cast || []}
              trailerUrl={item.trailerUrl}
              providers={item.providers || []}
              genreMap={genreMap}
              onAddToWatchlist={onAddToWatchlist}
              onOpenTrailer={onOpenTrailer}
              isMain={item.isMain}
              variant={item.aiRecommended ? 'ai' : 'normal'}
              aiReason={item.aiReason || ''}
              enableTypingReason={animated && Boolean(item.aiRecommended)}
              typingReasonDelay={animated ? index * 420 : 0}
            />
          </motion.div>
        ))}
      </motion.section>
    )
  }

  return (
    <section className="movie-grid">
      {items.map((item, index) => (
        <motion.div
          key={item.movie.id}
          className="movie-grid-item"
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReduced ? 0.01 : 0.42,
            delay: prefersReduced ? 0 : Math.min(index * 0.052, 0.36),
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <MovieCard
            movie={item.movie}
            cast={item.cast || []}
            trailerUrl={item.trailerUrl}
            providers={item.providers || []}
            genreMap={genreMap}
            onAddToWatchlist={onAddToWatchlist}
            onOpenTrailer={onOpenTrailer}
            isMain={item.isMain}
            variant={item.aiRecommended ? 'ai' : 'normal'}
            aiReason={item.aiReason || ''}
          />
        </motion.div>
      ))}
    </section>
  )
}

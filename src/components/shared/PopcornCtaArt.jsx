import { motion, useReducedMotion } from 'framer-motion'
import popcornCta from '../../assets/popcornCta.png'

export default function PopcornCtaArt({ className = '', size = 'compact' }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      className={`popcorn-cta-art popcorn-cta-art--${size}${className ? ` ${className}` : ''}`}
      whileHover={
        prefersReduced ?
          undefined
        : {
            rotate: 12,
            transition: {
              duration: 1.05,
              ease: [0.22, 0.45, 0.32, 0.98],
            },
          }
      }
      whileTap={
        prefersReduced ?
          undefined
        : {
            rotate: 18,
            scale: 0.97,
            transition: {
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            },
          }
      }
    >
      <span className="popcorn-cta-art__glow" aria-hidden />
      <img
        src={popcornCta}
        alt=""
        className="popcorn-cta-art__img"
        draggable={false}
      />
    </motion.div>
  )
}

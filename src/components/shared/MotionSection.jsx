import { motion, useReducedMotion } from 'framer-motion'

export default function MotionSection({
  children,
  className = '',
  as = 'section',
  delay = 0,
  y = 22,
  amount = 0.15,
}) {
  const prefersReduced = useReducedMotion()
  const Component = as === 'div' ? motion.div : motion.section
  const staticState = { opacity: 1, y: 0 }
  const entrance = prefersReduced ? staticState : { opacity: 0, y }

  return (
    <Component
      className={className}
      initial={entrance}
      whileInView={staticState}
      viewport={{ once: true, amount, margin: '0px 0px -6% 0px' }}
      transition={{
        duration: prefersReduced ? 0.01 : 0.52,
        delay: prefersReduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </Component>
  )
}

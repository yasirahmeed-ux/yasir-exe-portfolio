import { motion } from 'framer-motion'
import { fadeUp } from '@/animations/variants'

/**
 * Fades + lifts its content into view once, when scrolled to.
 * Under <MotionConfig reducedMotion="user"> the lift is dropped and only
 * the opacity fade remains.
 *
 * `delay` staggers siblings; `as` picks the element (div, li, article...).
 */
export default function Reveal({ as = 'div', delay = 0, className = '', children, ...rest }) {
  const Component = motion[as]
  return (
    <Component
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
      {...rest}
    >
      {children}
    </Component>
  )
}

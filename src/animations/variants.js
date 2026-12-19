/**
 * Reusable Framer Motion variants.
 * Usage:
 *   <motion.div variants={staggerContainer} initial="hidden" animate="show">
 *     <motion.h1 variants={fadeUp}>...</motion.h1>
 *   </motion.div>
 *
 * GSAP timelines (scroll-driven / 3D camera work) will live alongside these
 * in later phases.
 */

const cinematicEase = [0.22, 1, 0.36, 1]

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: cinematicEase } },
}

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease: cinematicEase } },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 1, ease: cinematicEase } },
}

/** Parent wrapper that reveals its children one after another. */
export const staggerContainer = (stagger = 0.12, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

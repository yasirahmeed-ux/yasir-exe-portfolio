import { AnimatePresence, motion } from 'framer-motion'
import BrandMark from '@/components/BrandMark'

/**
 * Full-screen boot loader.
 *
 * Props:
 *  - progress (0–100): drives the bar + percentage. Supplied by
 *    useLoadingProgress, which combines a minimum timer, real three.js asset
 *    progress (drei `useProgress`, via src/three/AssetProgressBridge.jsx) and
 *    the 3D scene's first rendered frame.
 *  - visible: when false the loader fades out (AnimatePresence exit).
 */
export default function LoadingScreen({ progress = 0, visible = true }) {
  const pct = Math.min(Math.max(Math.round(progress), 0), 100)

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          aria-label={`Loading ${pct}%`}
        >
          <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative flex w-64 flex-col items-center gap-6 sm:w-80">
            <BrandMark className="text-2xl sm:text-3xl" />

            {/* Progress bar */}
            <div className="relative h-px w-full overflow-hidden bg-line">
              <div
                className="absolute inset-y-0 left-0 bg-linear-to-r from-primary to-accent shadow-glow-accent transition-[width] duration-150 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex w-full justify-between font-mono text-[11px] tracking-[0.2em] text-fg-muted uppercase">
              <span>Initializing universe</span>
              <span className="text-accent tabular-nums">{String(pct).padStart(3, '0')}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { usePointer } from '@/hooks/usePointer'
import CanvasShell from '../CanvasShell'
import UniverseScene from './UniverseScene'
import UniverseFallback from './UniverseFallback'

const UNIVERSE_CAMERA = { position: [0, 3.3, 9.6], fov: 45, near: 0.1, far: 80 }
const UNIVERSE_DPR = [1, 1.75] // larger canvas than the hero → slightly lower DPR cap

/**
 * Interactive 3D navigation hub. Lazily loaded by UniverseSection when the
 * section approaches the viewport (so it never competes with the hero load).
 * Interactive (R3F pointer events on), unlike the decorative hero canvas.
 */
export default function UniverseCanvas({ activeId, hoveredId, onHover, onSelect }) {
  const containerRef = useRef(null)
  const pointer = usePointer(containerRef)
  const reducedMotion = useReducedMotion() ?? false
  const [starCount] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches ? 220 : 420,
  )

  return (
    <CanvasShell
      containerRef={containerRef}
      camera={UNIVERSE_CAMERA}
      dprRange={UNIVERSE_DPR}
      fallback={<UniverseFallback />}
      interactive
    >
      <UniverseScene
        activeId={activeId}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        pointer={pointer}
        starCount={starCount}
        reducedMotion={reducedMotion}
      />
    </CanvasShell>
  )
}

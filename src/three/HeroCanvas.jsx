import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { usePointer } from '@/hooks/usePointer'
import CanvasShell from './CanvasShell'
import HeroScene from './HeroScene'
import AssetProgressBridge from './AssetProgressBridge'
import SceneFallback from './SceneFallback'

const HERO_CAMERA = { position: [0, 0, 7], fov: 35, near: 0.1, far: 50 }

/**
 * Hero 3D canvas: the digital fingerprint scene inside #hero-canvas-slot.
 * Hosting concerns (DPR, WebGL fallback, pause off-screen, ...) live in
 * CanvasShell. The canvas is decorative and non-interactive, so touch
 * scrolling is never blocked (the pointer is tracked on window instead).
 *
 * Props:
 *  - active:  start the intro choreography (true once the loader is done)
 *  - onReady: called once the first frame has rendered, or when falling back
 *  - onAssetProgress: receives drei useProgress state for the loading screen
 */
export default function HeroCanvas({ active = true, onReady, onAssetProgress }) {
  const containerRef = useRef(null)
  const pointer = usePointer(containerRef)
  const reducedMotion = useReducedMotion() ?? false
  const [particleCount] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches ? 260 : 520,
  )

  return (
    <CanvasShell
      containerRef={containerRef}
      camera={HERO_CAMERA}
      fallback={<SceneFallback />}
      onFallback={onReady} // never leave the loading screen waiting
      overlay={<AssetProgressBridge onProgress={onAssetProgress} />}
    >
      <HeroScene
        active={active}
        reducedMotion={reducedMotion}
        pointer={pointer}
        particleCount={particleCount}
        onReady={onReady}
      />
    </CanvasShell>
  )
}

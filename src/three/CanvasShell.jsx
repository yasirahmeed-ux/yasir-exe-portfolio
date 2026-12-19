import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useInView } from 'framer-motion'
import WebGLErrorBoundary from './WebGLErrorBoundary'
import { isWebGLAvailable } from './utils/webgl'

const DEFAULT_DPR = [1, 2]

/**
 * Reusable host for every R3F scene on the site (hero, universe, ...).
 * Owns the "hosting" concerns so scene components only deal with 3D:
 *
 *  - fills its positioned parent absolutely → no layout shift
 *  - measures with offsetSize, so CSS transforms (framer-motion scale-ins)
 *    don't shrink the drawing buffer on mount
 *  - DPR clamped to `dprRange`, dropped to 1 on low FPS, locked at 1 after
 *    3 flip-flops so borderline GPUs don't thrash
 *  - transparent background (glass panels + page glows show through)
 *  - pauses rendering when scrolled off-screen (frameloop "never")
 *  - WebGL feature check, error boundary and context-loss → `fallback`
 *
 * Props:
 *  - fallback:     element shown when 3D can't run
 *  - onFallback:   called once if we fall back (e.g. release a loading screen)
 *  - interactive:  allow R3F pointer events (clickable objects). Off by
 *                  default so decorative canvases never block touch scrolling.
 *  - containerRef: optional ref to the wrapper div (e.g. for usePointer)
 *  - overlay:      DOM rendered beside the canvas, inside the wrapper
 *  - camera, dprRange, children
 */
export default function CanvasShell({
  fallback = null,
  onFallback,
  interactive = false,
  containerRef: externalRef,
  overlay = null,
  camera,
  dprRange = DEFAULT_DPR,
  children,
}) {
  const internalRef = useRef(null)
  const containerRef = externalRef ?? internalRef
  const inView = useInView(containerRef, { margin: '120px' })

  const [supported] = useState(isWebGLAvailable)
  const [contextLost, setContextLost] = useState(false)
  const [dpr, setDpr] = useState(dprRange)

  const failed = !supported || contextLost

  useEffect(() => {
    if (failed) onFallback?.()
  }, [failed, onFallback])

  if (failed) return fallback

  return (
    <div ref={containerRef} className="absolute inset-0">
      {overlay}
      <WebGLErrorBoundary fallback={fallback} onError={() => onFallback?.()}>
        <Canvas
          dpr={dpr}
          resize={{ offsetSize: true }}
          frameloop={inView ? 'always' : 'never'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          camera={camera}
          style={interactive ? undefined : { pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            gl.domElement.addEventListener('webglcontextlost', () => setContextLost(true), {
              once: true,
            })
          }}
        >
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(dprRange)}
            onFallback={() => setDpr(1)}
          />
          {children}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}

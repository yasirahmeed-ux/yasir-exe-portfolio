import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { isWebGLAvailable } from '@/three/utils/webgl'

/** Page load time (ms) from the Navigation Timing API, if available. */
function readLoadTime() {
  const nav = performance.getEntriesByType?.('navigation')?.[0]
  return nav && nav.loadEventEnd > 0 ? Math.round(nav.loadEventEnd) : null
}

/**
 * REAL telemetry from the visitor's own browser session (nothing simulated):
 * frame rate, pixel ratio, viewport, CPU threads, WebGL support, motion
 * preference, page load time and (Chromium only) connection type.
 *
 * The FPS sampler only runs while `active` (section on screen), so it costs
 * nothing when the Command Center is scrolled away.
 */
export function useSessionTelemetry(active) {
  const reducedMotion = useReducedMotion() ?? false
  const [fps, setFps] = useState(null)
  const [viewport, setViewport] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const [webgl] = useState(isWebGLAvailable)
  const [loadTime, setLoadTime] = useState(readLoadTime)

  // FPS: count rAF callbacks, publish twice a second
  useEffect(() => {
    if (!active) return
    let frames = 0
    let last = performance.now()
    let raf
    const tick = (now) => {
      frames++
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    if (loadTime === null) {
      // load may not have finished when the hook mounted
      window.addEventListener('load', () => setLoadTime(readLoadTime()), { once: true })
    }
    return () => window.removeEventListener('resize', onResize)
  }, [loadTime])

  return {
    fps,
    dpr: Math.round(window.devicePixelRatio * 100) / 100,
    viewport,
    cores: navigator.hardwareConcurrency ?? null,
    webgl,
    reducedMotion,
    loadTime,
    connection: navigator.connection?.effectiveType ?? null,
  }
}

import { useEffect, useState } from 'react'

/**
 * Drives the LoadingScreen by combining three signals:
 *
 *  1. Timed ramp    — eases 0 → 100 over `minDuration` after window load, so
 *                     the loader never just flashes.
 *  2. Asset loading — `assets` is drei's `useProgress()` state
 *                     ({ active, progress, total }), reported by
 *                     src/three/AssetProgressBridge.jsx from inside the lazy
 *                     3D chunk (keeps three.js out of the main bundle).
 *                     With no GLTF/texture assets yet, `total` is 0 and this
 *                     counts as complete, so progress never stalls at 0%.
 *                     When real assets arrive, the bar follows them.
 *  3. Scene ready   — `sceneReady` flips once the WebGL canvas has rendered its
 *                     first frame (or fallen back). Progress holds at 96%
 *                     until then, so the hero never pops in half-compiled.
 *
 * Safety: after `timeout` ms the loader finishes regardless, so a slow or
 * broken GPU can never trap visitors on the loading screen.
 */
export function useLoadingProgress({
  minDuration = 1400,
  sceneReady = true,
  assets = { active: false, progress: 0, total: 0 },
  timeout = 8000,
} = {}) {
  const { active: assetsActive, progress: assetProgress, total } = assets
  const [timed, setTimed] = useState(0)
  const [timedOut, setTimedOut] = useState(false)

  // 1. Timed ramp
  useEffect(() => {
    let frame
    let start

    const tick = (now) => {
      start ??= now
      const t = Math.min((now - start) / minDuration, 1)
      setTimed(Math.round((1 - Math.pow(1 - t, 3)) * 100)) // ease-out cubic
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    const begin = () => (frame = requestAnimationFrame(tick))

    if (document.readyState === 'complete') begin()
    else window.addEventListener('load', begin, { once: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('load', begin)
    }
  }, [minDuration])

  // Safety valve
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), timeout)
    return () => clearTimeout(id)
  }, [timeout])

  // 2. Assets (no assets registered → treat as 100%)
  const assetPct = total === 0 ? 100 : assetProgress
  const assetsDone = !assetsActive && assetPct >= 100

  // 3. Combine
  const raw = Math.min(timed, assetPct)
  const gatesOpen = timedOut || (assetsDone && sceneReady)
  const progress = timedOut ? 100 : gatesOpen ? raw : Math.min(raw, 96)

  return { progress, isLoaded: progress >= 100 }
}

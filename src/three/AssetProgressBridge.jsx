import { useEffect } from 'react'
import { useProgress } from '@react-three/drei'

/**
 * Reports three.js asset-loading progress (drei `useProgress`, which wraps
 * THREE.DefaultLoadingManager) up to the app's loading screen.
 *
 * Why a bridge instead of calling useProgress in useLoadingProgress?
 * Importing anything from `three` in the main bundle would drag three.js
 * out of the lazy 3D chunk and into the first-paint bundle (~+400 kB).
 * Keeping this here means three.js only downloads with the canvas.
 */
export default function AssetProgressBridge({ onProgress }) {
  const { active, progress, total } = useProgress()

  useEffect(() => {
    onProgress?.({ active, progress, total })
  }, [active, progress, total, onProgress])

  return null
}

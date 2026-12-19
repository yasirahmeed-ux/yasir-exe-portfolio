import { useEffect, useRef } from 'react'

/**
 * Tracks the pointer WITHOUT causing React re-renders (values live in a ref
 * and are read inside useFrame).
 *
 * pointer.current = {
 *   x, y            // window-normalised, -1 → 1 (y up)  → used for tilt/parallax
 *   localX, localY  // relative to `targetRef` element, -1 → 1 inside it
 *   inside          // pointer currently over the target element
 * }
 */
export function usePointer(targetRef) {
  const pointer = useRef({ x: 0, y: 0, localX: 0, localY: 0, inside: false })

  useEffect(() => {
    const onMove = (e) => {
      const p = pointer.current
      p.x = (e.clientX / window.innerWidth) * 2 - 1
      p.y = -((e.clientY / window.innerHeight) * 2 - 1)

      const el = targetRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      p.localX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      p.localY = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      p.inside = Math.abs(p.localX) <= 1 && Math.abs(p.localY) <= 1
    }

    // Touch has no hover: drop the highlight when the finger lifts
    const onUp = (e) => {
      if (e.pointerType !== 'mouse') pointer.current.inside = false
    }
    const onLeave = () => {
      pointer.current.inside = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [targetRef])

  return pointer
}

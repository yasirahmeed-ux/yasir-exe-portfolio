import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { NavigationContext } from '@/hooks/useNavigation'

/** How long a programmatic scroll may hold the scroll-spy lock at most. */
const LOCK_FALLBACK_MS = 1500

/**
 * Single source of truth for "where are we" on the page.
 *
 * Scroll-spy: an IntersectionObserver watches a thin band across the middle
 * of the viewport. Whichever section crosses that band becomes `activeId`.
 *
 * Programmatic navigation (navigateTo): the target becomes active
 * immediately, and the scroll-spy is locked until the scroll finishes
 * (`scrollend`, with a timeout fallback). Without the lock, a smooth scroll
 * from Home → Contact would briefly flash About/Skills/Projects in the
 * navbar and drag the 3D camera through every node on the way.
 *
 * Reduced motion: scrolling jumps instantly instead of animating.
 * Deep links: an initial #hash is honoured once the sections exist.
 */
export default function NavigationProvider({ sectionIds, children }) {
  const reducedMotion = useReducedMotion() ?? false
  const [activeId, setActiveId] = useState(sectionIds[0])
  const [hoveredId, setHoveredId] = useState(null)

  const locked = useRef(false)
  const timers = useRef({ delay: 0, release: 0 })

  // ---- Scroll-spy
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (locked.current) return
        const hit = entries.filter((e) => e.isIntersecting).pop()
        if (hit) setActiveId(hit.target.id)
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [sectionIds])

  // Clear pending timers on unmount
  useEffect(() => {
    const t = timers.current
    return () => {
      clearTimeout(t.delay)
      clearTimeout(t.release)
    }
  }, [])

  // ---- Programmatic navigation
  const navigateTo = useCallback(
    (id, { delay = 0, instant = false } = {}) => {
      const el = document.getElementById(id)
      if (!el) return

      const t = timers.current
      clearTimeout(t.delay)
      clearTimeout(t.release)

      setActiveId(id)
      locked.current = true

      const release = () => {
        clearTimeout(t.release)
        window.removeEventListener('scrollend', release)
        locked.current = false
      }

      const go = () => {
        // 'instant', not 'auto': 'auto' defers to the CSS scroll-behavior
        // (smooth), which would ignore the reduced-motion preference.
        el.scrollIntoView({ behavior: instant || reducedMotion ? 'instant' : 'smooth', block: 'start' })
        history.replaceState(null, '', `#${id}`)
        // Move keyboard/screen-reader focus to the section without re-scrolling
        el.focus({ preventScroll: true })

        window.addEventListener('scrollend', release, { once: true })
        t.release = setTimeout(release, LOCK_FALLBACK_MS) // no scroll needed / no scrollend support
      }

      if (delay > 0 && !reducedMotion) t.delay = setTimeout(go, delay)
      else go()
    },
    [reducedMotion],
  )

  // ---- Deep links (/#projects): the browser's own hash jump happens before
  // React renders the sections, so honour the hash once on mount.
  const handledInitialHash = useRef(false)
  useEffect(() => {
    if (handledInitialHash.current) return // once: later re-renders must not re-jump
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!sectionIds.includes(id) || id === sectionIds[0]) return
    const frame = requestAnimationFrame(() => {
      handledInitialHash.current = true
      navigateTo(id, { instant: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [sectionIds, navigateTo])

  const value = useMemo(
    () => ({ activeId, hoveredId, setHoveredId, navigateTo }),
    [activeId, hoveredId, navigateTo],
  )

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

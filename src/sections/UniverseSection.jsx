import { lazy, Suspense, useCallback, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { navLinks } from '@/data/siteConfig'
import { useNavigation } from '@/hooks/useNavigation'
import WebGLErrorBoundary from '@/three/WebGLErrorBoundary'
import UniverseFallback from '@/three/universe/UniverseFallback'

// Lazy: shares the three.js chunk with the hero, and only mounts when the
// section approaches the viewport (no second WebGL context at page load).
const UniverseCanvas = lazy(() => import('@/three/universe/UniverseCanvas'))

/** Lets the camera visibly start its flight before the page scrolls away. */
const TRAVEL_DELAY_MS = 700

/**
 * The Digital Universe: an interactive 3D map of the portfolio.
 *
 * Two synchronized ways to navigate:
 *  - the 3D hub (mouse/touch): hover a node to preview, click to travel
 *  - the "Sectors" list: real <button>s, fully keyboard/screen-reader
 *    accessible, and the only control needed if WebGL is unavailable
 *    (the canvas itself is aria-hidden decoration)
 * Both drive the same shared navigation state as the Navbar.
 */
export default function UniverseSection() {
  const { activeId, hoveredId, setHoveredId, navigateTo } = useNavigation()
  const reducedMotion = useReducedMotion() ?? false
  const slotRef = useRef(null)
  const near = useInView(slotRef, { once: true, margin: '400px' })

  const travel = useCallback(
    (id) => navigateTo(id, { delay: reducedMotion ? 0 : TRAVEL_DELAY_MS }),
    [navigateTo, reducedMotion],
  )

  return (
    <section
      id="universe"
      tabIndex={-1}
      aria-labelledby="universe-title"
      className="mx-auto max-w-7xl px-5 pt-20 pb-24 sm:px-8"
    >
      <header className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">// Navigation hub</p>
        <h2 id="universe-title" className="mt-3 text-3xl font-semibold sm:text-4xl">
          Explore the <span className="text-gradient">Digital Universe</span>
        </h2>
        <p className="mt-4 text-fg-muted">
          Every node is a sector of this portfolio. Hover to scan it, select it to travel there.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_17rem]">
        {/* 3D hub */}
        <div
          ref={slotRef}
          className="glass relative aspect-square overflow-hidden rounded-3xl sm:aspect-video"
          aria-hidden="true"
        >
          {near ? (
            <WebGLErrorBoundary fallback={<UniverseFallback />}>
              <Suspense fallback={<UniverseFallback />}>
                <UniverseCanvas
                  activeId={activeId}
                  hoveredId={hoveredId}
                  onHover={setHoveredId}
                  onSelect={travel}
                />
              </Suspense>
            </WebGLErrorBoundary>
          ) : (
            <UniverseFallback />
          )}
        </div>

        {/* Accessible sector list (always works, with or without WebGL) */}
        <nav aria-label="Universe sectors" className="glass rounded-3xl p-3">
          <p className="px-3 pt-2 pb-3 font-mono text-[10px] tracking-[0.3em] text-fg-muted uppercase">
            Sectors
          </p>
          <ol className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {navLinks.map(({ id, label }, i) => {
              const active = activeId === id
              const previewed = hoveredId === id
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => travel(id)}
                    onMouseEnter={() => setHoveredId(id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(id)}
                    onBlur={() => setHoveredId(null)}
                    aria-current={active ? 'location' : undefined}
                    className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left font-mono text-sm transition-all duration-300 ${
                      active
                        ? 'border-accent/40 bg-accent/10 text-fg'
                        : previewed
                          ? 'border-line bg-surface/60 text-fg'
                          : 'border-transparent text-fg-muted hover:text-fg'
                    }`}
                  >
                    <span className="text-xs text-primary">0{i + 1}</span>
                    <span className="flex-1">{label}</span>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className={`transition-all duration-300 ${
                        active || previewed
                          ? 'translate-x-0 text-accent opacity-100'
                          : '-translate-x-1 opacity-0 group-focus-visible:opacity-100'
                      }`}
                    />
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </div>
    </section>
  )
}

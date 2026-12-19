import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { siteConfig } from '@/data/siteConfig'
import { fadeUp, scaleIn, staggerContainer } from '@/animations/variants'
import SectionLink from '@/components/SectionLink'
import SceneFallback from '@/three/SceneFallback'
import WebGLErrorBoundary from '@/three/WebGLErrorBoundary'

// three.js + R3F are code-split into their own chunk so the page shell,
// navbar and loader paint immediately while the 3D engine downloads.
const HeroCanvas = lazy(() => import('@/three/HeroCanvas'))

/**
 * Hero — first screen of the site.
 *
 * Layout: text column (left) + 3D canvas slot (right) on large screens;
 * stacked on mobile with the canvas slot below the text.
 *
 * `#hero-canvas-slot` hosts the React Three Fiber scene (src/three/).
 * Its aspect ratio is fixed by CSS and the canvas fills it absolutely, so
 * nothing shifts when the scene mounts. A CSS fallback shows while the 3D
 * chunk loads, or permanently if WebGL is unavailable.
 *
 * Props:
 *  - ready:        start entrance animations (2D + 3D) once the loader finishes
 *  - onSceneReady:    forwarded to HeroCanvas; tells App the 3D scene is ready
 *  - onAssetProgress: forwarded to HeroCanvas; real 3D asset progress for the loader
 */
export default function HeroSection({ ready = true, onSceneReady, onAssetProgress }) {
  return (
    <section id="home" tabIndex={-1} className="relative isolate overflow-hidden pt-16">
      {/* Ambient background: grid + soft blue/cyan glows */}
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 -left-40 -z-10 size-[32rem] rounded-full bg-primary/20 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 size-[28rem] rounded-full bg-accent/10 blur-[120px]"
        aria-hidden="true"
      />

      <motion.div
        variants={staggerContainer(0.12, 0.1)}
        initial="hidden"
        animate={ready ? 'show' : 'hidden'}
        className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-8"
      >
        {/* ---------- Text column ---------- */}
        <div className="flex flex-col items-start">
          <motion.p
            variants={fadeUp}
            className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs tracking-[0.2em] text-accent uppercase"
          >
            <span className="size-1.5 rounded-full bg-accent shadow-glow-accent" />
            System online
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-mono text-5xl leading-none font-bold tracking-tight sm:text-6xl lg:text-7xl"
          >
            {siteConfig.brand.split('.')[0]}
            <span className="text-gradient">.{siteConfig.brand.split('.')[1]}</span>
          </motion.h1>

          <motion.h2
            variants={fadeUp}
            className="mt-4 text-xl font-medium tracking-[0.25em] text-fg-muted uppercase sm:text-2xl"
          >
            {siteConfig.title}
          </motion.h2>

          <motion.p variants={fadeUp} className="mt-6 max-w-lg text-base text-fg-muted sm:text-lg">
            {siteConfig.tagline}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
            <SectionLink
              to="projects"
              className="group inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-primary-strong to-primary px-6 py-3 font-medium text-fg transition-shadow duration-300 hover:glow-primary"
            >
              Explore Projects
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </SectionLink>
            <SectionLink
              to="contact"
              className="glass inline-flex items-center gap-2 rounded-lg px-6 py-3 font-medium text-fg transition-all duration-300 hover:border-accent/50 hover:text-accent"
            >
              Get in Touch
            </SectionLink>
          </motion.div>
        </div>

        {/* ---------- 3D canvas slot ---------- */}
        <motion.div
          variants={scaleIn}
          id="hero-canvas-slot"
          className="glass relative aspect-square w-full overflow-hidden rounded-3xl lg:aspect-[4/5] lg:max-h-[70vh]"
          aria-label="Interactive 3D digital fingerprint"
          role="img"
        >
          <WebGLErrorBoundary fallback={<SceneFallback />} onError={onSceneReady}>
            <Suspense fallback={<SceneFallback />}>
              <HeroCanvas
                active={ready}
                onReady={onSceneReady}
                onAssetProgress={onAssetProgress}
              />
            </Suspense>
          </WebGLErrorBoundary>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <SectionLink
        to="universe"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 font-mono text-[10px] tracking-[0.3em] text-fg-muted uppercase transition-colors hover:text-accent sm:flex"
        aria-label="Scroll to the Digital Universe"
      >
        Scroll
        <ChevronDown size={16} className="animate-bounce" />
      </SectionLink>
    </section>
  )
}

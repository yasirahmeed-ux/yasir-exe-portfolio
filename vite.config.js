import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { siteConfig } from './src/data/siteConfig.js'

/**
 * Libraries used ONLY by the lazy 3D scenes → one cacheable `three-vendor`
 * chunk. Never list anything the main bundle imports (e.g. react, scheduler)
 * or three.js would be pulled into first paint. Conversely, every dependency
 * of these libraries that the main bundle does NOT use must be listed (e.g.
 * @babel/runtime, used by drei), or it lands in a scene chunk and creates an
 * import cycle — `chunkGraphGuard` below fails the build if that happens.
 */
const THREE_VENDOR =
  /[\\/]node_modules[\\/](three|three-stdlib|@react-three|zustand|its-fine|suspend-react|react-use-measure|react-reconciler|maath|troika-[^\\/]+|@use-gesture|meshline|camera-controls|detect-gpu|stats-gl|tunnel-rat|use-sync-external-store|@babel[\\/]runtime)[\\/]/

/** Chunks that must only ever load lazily (never from the entry bundle). */
const LAZY_ONLY_CHUNKS = /^assets\/(three-vendor|scene-kit|HeroCanvas|UniverseCanvas|NeuralCanvas)-/

/**
 * Build-time safety net for the manual chunking:
 *  1. no import cycles between chunks (a cycle leaves imports `undefined`
 *     at runtime, e.g. "Vector3 is not a constructor")
 *  2. the entry bundle never statically imports a lazy 3D chunk
 * Either problem fails the build with a clear message instead of shipping
 * a site whose 3D silently falls back.
 */
function chunkGraphGuard() {
  return {
    name: 'yasir-chunk-graph-guard',
    apply: 'build',
    generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter((c) => c.type === 'chunk')
      const imports = new Map(chunks.map((c) => [c.fileName, c.imports]))

      for (const entry of chunks.filter((c) => c.isEntry)) {
        const bad = entry.imports.filter((f) => LAZY_ONLY_CHUNKS.test(f))
        if (bad.length) this.error(`Entry ${entry.fileName} statically imports lazy 3D chunk(s): ${bad.join(', ')}`)
      }

      const state = new Map() // fileName → 'visiting' | 'done'
      const visit = (file, trail) => {
        if (state.get(file) === 'done') return
        if (state.get(file) === 'visiting') {
          this.error(`Chunk import cycle: ${[...trail, file].join(' → ')}`)
        }
        state.set(file, 'visiting')
        for (const dep of imports.get(file) ?? []) visit(dep, [...trail, file])
        state.set(file, 'done')
      }
      for (const file of imports.keys()) visit(file, [])
    },
  }
}

/** src/three files the main bundle imports directly (fallbacks, feature checks). */
const THREE_MAIN_MODULES =
  /[\\/]src[\\/]three[\\/](WebGLErrorBoundary|SceneFallback|NeuralFallback|universe[\\/]UniverseFallback|utils[\\/](webgl|neuralGraph|random))\.jsx?$/

/**
 * Public site URL for absolute Open Graph / Twitter image + canonical tags
 * (social crawlers ignore relative image URLs). Resolved in order:
 *   1. siteConfig.siteUrl            (set it once you have a domain)
 *   2. SITE_URL env var              (any host)
 *   3. VERCEL_PROJECT_PRODUCTION_URL (set automatically by Vercel)
 *   4. URL                           (set automatically by Netlify)
 * With none available, the image falls back to a relative path and the
 * og:url / canonical tags are omitted rather than guessed.
 */
function resolveSiteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const raw =
    siteConfig.siteUrl ||
    process.env.SITE_URL ||
    (vercel ? `https://${vercel}` : '') ||
    process.env.URL ||
    ''
  return raw.replace(/\/+$/, '')
}

function socialMetaTags() {
  return {
    name: 'yasir-social-meta',
    transformIndexHtml() {
      const siteUrl = resolveSiteUrl()
      const image = `${siteUrl}/og-image.png`
      const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
      const tags = [
        meta({ property: 'og:image', content: image }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ property: 'og:image:alt', content: `${siteConfig.brand} — ${siteConfig.title}` }),
        meta({ name: 'twitter:image', content: image }),
      ]
      if (siteUrl) {
        tags.push(meta({ property: 'og:url', content: `${siteUrl}/` }))
        tags.push({ tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' })
      }
      return tags
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Tailwind CSS v4 runs as a Vite plugin — no tailwind.config.js / postcss.config.js needed.
    // Design tokens live in src/styles/index.css under @theme.
    tailwindcss(),
    socialMetaTags(),
    chunkGraphGuard(),
  ],
  resolve: {
    alias: {
      // `@/components/Navbar` instead of `../../components/Navbar`
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Lower the CSS target (JS keeps Vite's default) so the minifier rewrites
    // modern syntax for older phones/in-app browsers — e.g. range media
    // queries `(width>=40rem)` → `(min-width:40rem)`, oklch() → rgb().
    // Cascade layers are flattened separately (postcss.config.js).
    cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14'],
    rolldownOptions: {
      output: {
        // Rolldown (Vite 8) replaces Rollup's deprecated `manualChunks` with
        // `codeSplitting.groups`. Both groups only contain modules reached
        // through the lazy canvases, so they never load before the 3D does.
        codeSplitting: {
          // Groups take ONLY the modules their test matches. The default
          // (true) would also drag in their dependencies — react, react-dom,
          // framer-motion — and make the main bundle import the 3D chunks.
          includeDependenciesRecursively: false,
          groups: [
            { name: 'three-vendor', test: THREE_VENDOR, priority: 20 },
            {
              // app-side 3D code shared by 2+ scenes (CanvasShell, ParticleField, usePointer…)
              name: 'scene-kit',
              test: (id) =>
                /[\\/]src[\\/](three[\\/]|hooks[\\/]usePointer)/.test(id) && !THREE_MAIN_MODULES.test(id),
              minShareCount: 2,
              priority: 10,
            },
          ],
        },
      },
    },
    // three-vendor (three.js WebGLRenderer + React Three Fiber + drei bits)
    // is ~900 kB minified / ~240 kB gzip: the floor for any three.js app.
    // It's lazy-loaded behind the loader and never blocks first paint, so
    // the limit is set just above it to flag anything *unexpected*.
    chunkSizeWarningLimit: 1000,
  },
})

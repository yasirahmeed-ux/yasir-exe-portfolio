import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Tailwind CSS v4 runs as a Vite plugin — no tailwind.config.js / postcss.config.js needed.
    // Design tokens live in src/styles/index.css under @theme.
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // `@/components/Navbar` instead of `../../components/Navbar`
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // The lazy 3D chunk (three.js WebGLRenderer + React Three Fiber) is
    // ~1 MB minified / ~275 kB gzip. That's the floor for any three.js app,
    // and it's code-split behind the loading screen, so it never blocks
    // first paint (the main bundle stays ~390 kB). The limit is raised so
    // the build only warns if something *unexpected* grows past it.
    chunkSizeWarningLimit: 1100,
  },
})

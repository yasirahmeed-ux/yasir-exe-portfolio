import cascadeLayers from '@csstools/postcss-cascade-layers'

/**
 * Tailwind CSS v4 puts EVERY rule (reset, fonts, utilities) inside CSS
 * cascade layers (`@layer base { … }`). Browsers without @layer support
 * (Chrome/Android WebView < 99, Safari/iOS < 15.4, older Samsung Internet
 * and in-app browsers) silently drop those blocks, so the site rendered
 * with no styling at all on such phones while the JS/3D still ran.
 *
 * This plugin rewrites the layers into plain rules with equivalent
 * specificity ordering, so the CSS applies everywhere. It runs on
 * Tailwind's generated output (Vite applies PostCSS after @tailwindcss/vite).
 */
export default {
  plugins: [cascadeLayers()],
}

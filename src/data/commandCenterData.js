/**
 * Command Center content. Everything here describes THIS website and is
 * true of its code. No real-world systems, threats, CVEs or "hacking".
 *
 * Statuses are resolved live in the panels (e.g. WebGL support, whether a
 * contact email is configured), so the HUD never shows a made-up state.
 */

/** Portfolio modules shown in Diagnostics. `kind` decides how status is derived. */
export const systemModules = [
  { id: 'fingerprint', label: 'Hero · Digital Fingerprint', kind: 'webgl' },
  { id: 'universe', label: 'Digital Universe hub', kind: 'webgl' },
  { id: 'neural', label: 'Neural Core visualization', kind: 'webgl' },
  { id: 'assistant', label: 'Portfolio Assistant', kind: 'local' },
  { id: 'contact', label: 'Contact uplink', kind: 'contact' },
  { id: 'links', label: 'Project links', kind: 'links' },
]

/**
 * Security & resilience checklist. `live` checks are re-verified against
 * the running page when the visitor clicks "Run audit"; the rest are
 * static facts about how the site is built.
 */
export const securityChecks = [
  {
    id: 'no-backend',
    title: 'No data collection',
    detail: 'The contact form never transmits or stores data. There is no backend.',
  },
  {
    id: 'no-keys',
    title: 'No API keys shipped',
    detail: 'The Portfolio Assistant runs entirely in your browser. No external AI service.',
  },
  {
    id: 'safe-links',
    title: 'Safe external links',
    detail: 'Links that open a new tab use rel="noopener noreferrer".',
    live: 'safe-links',
  },
  {
    id: 'validation',
    title: 'Input validation',
    detail: 'Contact fields are validated client-side before any action is taken.',
  },
  {
    id: 'fallbacks',
    title: 'Graceful degradation',
    detail: 'Every 3D scene has an error boundary and a non-WebGL fallback.',
    live: 'webgl',
  },
  {
    id: 'motion',
    title: 'Motion safety',
    detail: 'Animations respect your reduced-motion system setting.',
    live: 'motion',
  },
]

/** Informational note, so the audit is honest about third parties. */
export const thirdPartyNote = 'Third-party requests: Google Fonts (typography) only.'

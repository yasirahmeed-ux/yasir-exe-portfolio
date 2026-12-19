# YASIR.EXE — The Digital Universe

Interactive 3D personal portfolio of **Yasir Ahmad**, a Computer Science student at UET Peshawar focused on 3D design, animation and interactive creative web development.

![YASIR.EXE social preview](public/og-image.png)

## Highlights

- **Procedural 3D hero:** a digital fingerprint drawn entirely with custom GLSL shaders, plus a scanner HUD, particle field and a GSAP intro synced to the loading screen.
- **Digital Universe:** an orbital navigation hub. Select a planet and the damped camera flies to it, then the page scrolls to that section.
- **Personal sections:** About (education timeline), Skills, Projects (accessible detail modal) and Contact (validated inquiry form, no backend).
- **Command Center:** a HUD with live telemetry from the visitor's own browser, an honest security checklist with live checks, an interactive terminal, and a procedural neural-network visualization. It is clearly labelled as an interactive demo.
- **Portfolio Assistant:** a local, rule-based chat widget that answers only from the site's data. No API keys, no network requests.
- **Accessibility and resilience:**
  - full keyboard support with visible focus, and Escape closes every overlay
  - `prefers-reduced-motion` respected everywhere
  - error boundaries and CSS/SVG fallbacks when WebGL is unavailable
- **Performance:**
  - three.js loads lazily in its own `three-vendor` chunk
  - 3D scenes pause when off-screen
  - resolution adapts to the GPU
  - no per-frame allocations

## Tech stack

| Area      | Tools                                                     |
| --------- | --------------------------------------------------------- |
| Framework | React 19, Vite 8 (Rolldown)                               |
| Styling   | Tailwind CSS v4 (design tokens in `@theme`)               |
| 3D        | Three.js, React Three Fiber, drei, custom GLSL shaders    |
| Motion    | GSAP (3D intro), Framer Motion (UI + reduced motion)      |
| Icons     | lucide-react (+ inline SVG brand icons)                   |
| Lint      | oxlint                                                    |

## Getting started

Requires **Node.js 20.19+ or 22.12+**.

```bash
npm install        # install dependencies
npm run dev        # dev server → http://localhost:5173
npm run lint       # oxlint
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## Make it yours: fill in the placeholders

All content is data-driven. Every unfilled link is a `'#'` or `''` marked `// TODO`, and the UI shows a "coming soon" state until you replace it, never a dead link.

| File                         | Field                                        | Status   |
| ---------------------------- | -------------------------------------------- | -------- |
| `src/data/siteConfig.js`     | `contactEmail`: inbox for the contact form   | ✅ set   |
| `src/data/siteConfig.js`     | `socialLinks`: GitHub, LinkedIn, Email       | ✅ set   |
| `src/data/siteConfig.js`     | `siteUrl`: custom domain for social previews | optional |
| `src/data/portfolioData.js`  | `links.live` / `links.repo` for each project | TODO     |

Profile, education, skills and projects live in `src/data/portfolioData.js`.

## Folder structure

```
├── public/                  favicon, apple-touch-icon, og-image (social preview)
├── src/
│   ├── animations/          shared Framer Motion variants
│   ├── components/          UI: Navbar, Footer, Modal, assistant, command-center/ panels
│   ├── data/                ← all site content (siteConfig, portfolioData, commandCenterData)
│   ├── hooks/               navigation, loading progress, pointer, telemetry
│   ├── lib/                 local Portfolio Assistant engine
│   ├── sections/            page sections (Hero, Universe, About, Skills, Projects, …)
│   ├── styles/              Tailwind v4 design system (index.css)
│   └── three/               3D: CanvasShell, scenes, shaders, universe/, utils/
├── index.html               meta + Open Graph tags
├── vite.config.js           chunking, social-meta plugin, chunk-graph guard
├── vercel.json / netlify.toml   deploy + caching/security headers
```

## Deployment

The site is a static Vite build (`dist/`) with in-page `#hash` navigation, so no SPA rewrites or base-path changes are needed on Vercel or Netlify.

**Vercel:** import the GitHub repo at [vercel.com/new](https://vercel.com/new) and click **Deploy**. `vercel.json` pins the build. Social-preview URLs use Vercel's production domain automatically.

**Netlify:** choose **Add new site → Import an existing project** and pick the repo. `netlify.toml` pins the build command, publish directory and Node version.

For a custom domain, set `siteUrl` in `src/data/siteConfig.js` (or a `SITE_URL` environment variable) so the Open Graph tags use it.

> GitHub Pages serves from a sub-path (`/<repo>/`). If you deploy there, set `base: '/<repo>/'` in `vite.config.js`.

## Build notes

- `vite.config.js` splits three.js/R3F into `three-vendor` and shared scene code into `scene-kit`. Both load only with the 3D scenes.
- A build-time **chunk-graph guard** fails the build if a chunk import cycle appears, or if the entry bundle imports a 3D chunk. Either would make the 3D silently fall back at runtime.

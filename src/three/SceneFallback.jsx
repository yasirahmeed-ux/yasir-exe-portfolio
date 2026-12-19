/**
 * Static CSS stand-in for the 3D scene. Shown:
 *  - while the three.js chunk is downloading (Suspense fallback)
 *  - when WebGL is unavailable or the scene crashes (error fallback)
 *
 * Pure CSS, no three.js, so it costs nothing to load.
 */
export default function SceneFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="relative size-40 animate-float rounded-full border border-primary/30 sm:size-56">
        <div className="absolute inset-4 rounded-full border border-accent/20" />
        <div className="absolute inset-8 rounded-full border border-dashed border-primary/20" />
        <div className="absolute inset-10 rounded-full bg-linear-to-br from-primary/30 to-accent/20 blur-xl" />
      </div>
    </div>
  )
}

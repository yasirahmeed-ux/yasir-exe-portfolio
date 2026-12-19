/**
 * Static CSS orbit diagram shown while the universe chunk loads, or
 * permanently if WebGL is unavailable. Purely decorative: navigation keeps
 * working through the sector list beside it. No three.js imports.
 */
const RINGS = [96, 78, 60, 42]

export default function UniverseFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="relative aspect-square h-4/5">
        {RINGS.map((size, i) => (
          <div
            key={size}
            className="absolute rounded-full border border-primary/20"
            style={{ inset: `${(100 - size) / 2}%` }}
          >
            <span
              className="absolute size-2 rounded-full bg-accent shadow-glow-accent"
              style={{ top: `${15 + i * 18}%`, left: `${i % 2 ? 2 : 90}%` }}
            />
          </div>
        ))}
        <div className="absolute inset-[44%] rounded-full bg-linear-to-br from-primary to-accent glow-accent" />
      </div>
    </div>
  )
}

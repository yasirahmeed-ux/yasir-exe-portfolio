/**
 * Animated SVG radar. One blip per portfolio module, cyan when online and
 * amber when on standby (blip positions are decorative). The sweep and
 * pings are CSS animations, so the global reduced-motion rule in
 * index.css stops them automatically.
 */
const BLIP_POSITIONS = [
  [62, 30],
  [30, 44],
  [70, 66],
  [42, 74],
  [24, 26],
  [78, 44],
]

export default function RadarScope({ statuses = [] }) {
  return (
    <div className="relative aspect-square w-full max-w-56" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="radar-bg">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#050816" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#radar-bg)" stroke="#3B82F6" strokeOpacity="0.35" strokeWidth="0.5" />
        {[36, 24, 12].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#3B82F6" strokeOpacity="0.22" strokeWidth="0.4" />
        ))}
        <line x1="2" y1="50" x2="98" y2="50" stroke="#3B82F6" strokeOpacity="0.18" strokeWidth="0.4" />
        <line x1="50" y1="2" x2="50" y2="98" stroke="#3B82F6" strokeOpacity="0.18" strokeWidth="0.4" />

        {/* Sweep wedge (rotates around the viewBox centre) */}
        <g className="origin-center animate-[spin_4s_linear_infinite]">
          <path d="M50 50 L98 50 A48 48 0 0 0 83.9 16.1 Z" fill="url(#radar-sweep)" />
          <line x1="50" y1="50" x2="98" y2="50" stroke="#22D3EE" strokeOpacity="0.8" strokeWidth="0.6" />
        </g>

        {statuses.map((online, i) => {
          const [x, y] = BLIP_POSITIONS[i % BLIP_POSITIONS.length]
          const color = online ? '#22D3EE' : '#FCD34D'
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="1.6" fill={color} />
              <circle
                cx={x}
                cy={y}
                r="1.6"
                fill="none"
                stroke={color}
                className="animate-ping"
                style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.4}s` }}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

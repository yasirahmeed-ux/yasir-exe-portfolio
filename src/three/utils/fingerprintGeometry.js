import { mulberry32 } from './random'

const TAU = Math.PI * 2

/** Shortest angular distance between two angles (radians). */
const angularDistance = (a, b) => Math.abs((((a - b + Math.PI) % TAU) + TAU) % TAU - Math.PI)

/**
 * Procedurally builds a stylised fingerprint as raw vertex data.
 *
 * How it works:
 *  1. Each ridge starts as a circle whose radius grows with its index.
 *  2. A small radius increase per revolution makes the ridges slightly
 *     spiral (a "whorl" pattern) instead of perfect concentric rings. The
 *     spiral seam starts at the bottom, hidden by the loop opening.
 *  3. ONE shared low-frequency deformation field (2 + 3 lobes) bends every
 *     ridge the same way, so ridges stay parallel like a real print. Each
 *     ridge only adds a tiny high-frequency wobble, smaller than the ridge
 *     spacing, so neighbouring ridges never cross.
 *  4. The shape is squashed horizontally (more so at the core, giving the
 *     elongated central loop) and stretched at the top to form the familiar
 *     fingertip "pear" silhouette.
 *  5. Outer ridges open at the bottom (a "loop" pattern), and random small
 *     gaps break the ridges, like real fingerprint minutiae.
 *  6. Ridges alternate between three z-layers so the print has real depth
 *     when it tilts toward the pointer.
 *
 * Output:
 *  - `line`: pairs of vertices for THREE.LineSegments (one draw call)
 *  - `dots`: a sparser subset for THREE.Points (glowing beads on the ridges)
 * Both carry per-vertex `ridge` (0 = core → 1 = outermost) and `angle`
 * attributes that the shader uses for the reveal, pulse and shimmer effects.
 */
export function buildFingerprint({
  ridges = 26,
  innerRadius = 0.14,
  outerRadius = 1.62,
  dotStride = 3,
  seed = 1337,
} = {}) {
  const rand = mulberry32(seed)
  const spacing = (outerRadius - innerRadius) / (ridges - 1)

  // Shared deformation phases → all ridges bend together (stay parallel)
  const fieldA = rand() * TAU
  const fieldB = rand() * TAU
  const START = -Math.PI / 2 // spiral seam at the bottom

  const line = { position: [], ridge: [], angle: [] }
  const dots = { position: [], ridge: [], angle: [] }

  for (let i = 0; i < ridges; i++) {
    const t = i / (ridges - 1)
    const base = innerRadius + i * spacing
    const phase = rand() * TAU
    const z = ((i % 3) - 1) * 0.07

    // Breaks in the ridge
    const gaps = []
    if (t > 0.5) {
      // loop opening at the bottom — wider for outer ridges
      gaps.push({ center: -Math.PI / 2 + (rand() - 0.5) * 0.3, width: 0.18 + (t - 0.5) * 1.1 })
    }
    const extraGaps = i < 2 ? 0 : 1 + Math.floor(rand() * 2)
    for (let g = 0; g < extraGaps; g++) {
      gaps.push({ center: rand() * TAU, width: 0.05 + rand() * 0.22 })
    }
    const inGap = (theta) => gaps.some((g) => angularDistance(theta, g.center) < g.width / 2)

    const squash = 0.62 + 0.2 * t // narrower core loop, rounder rim

    const pointAt = (theta) => {
      const field = 1 + 0.07 * Math.sin(2 * theta + fieldA) + 0.035 * Math.sin(3 * theta + fieldB)
      const spiral = spacing * 0.5 * (((theta - START) % TAU) / TAU)
      const detail = spacing * 0.22 * Math.sin(6 * theta + phase) // < spacing → no crossings
      const r = (base + spiral) * field + detail
      const y = Math.sin(theta) * r
      return [Math.cos(theta) * r * squash, y * (y > 0 ? 1.1 : 0.94), z]
    }

    // More segments on longer (outer) ridges → even vertex density
    const segments = Math.round(60 + 220 * t)
    for (let s = 0; s < segments; s++) {
      const a0 = START + (s / segments) * TAU
      const a1 = START + ((s + 1) / segments) * TAU
      if (inGap((a0 + a1) / 2)) continue

      const p0 = pointAt(a0)
      line.position.push(...p0, ...pointAt(a1))
      line.ridge.push(t, t)
      line.angle.push(a0, a1)

      if (s % dotStride === 0) {
        dots.position.push(...p0)
        dots.ridge.push(t)
        dots.angle.push(a0)
      }
    }
  }

  const toTyped = (o) => ({
    position: new Float32Array(o.position),
    ridge: new Float32Array(o.ridge),
    angle: new Float32Array(o.angle),
  })

  return { line: toTyped(line), dots: toTyped(dots) }
}

/**
 * Tick marks + corner brackets for the scanner HUD ring, as LineSegments data.
 */
export function buildScannerTicks({ count = 120, inner = 2.2, outer = 2.27, major = 2.34 } = {}) {
  const pts = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU
    const end = i % 10 === 0 ? major : outer
    pts.push(Math.cos(a) * inner, Math.sin(a) * inner, 0, Math.cos(a) * end, Math.sin(a) * end, 0)
  }
  // Four bracket arcs at the diagonals
  const R = 2.45
  for (let q = 0; q < 4; q++) {
    const c = Math.PI / 4 + (q * Math.PI) / 2
    const steps = 12
    for (let s = 0; s < steps; s++) {
      const a0 = c - 0.22 + (0.44 * s) / steps
      const a1 = c - 0.22 + (0.44 * (s + 1)) / steps
      pts.push(Math.cos(a0) * R, Math.sin(a0) * R, 0, Math.cos(a1) * R, Math.sin(a1) * R, 0)
    }
  }
  return new Float32Array(pts)
}

/**
 * Tiny seeded PRNG (mulberry32).
 * Procedural geometry uses a fixed seed so the fingerprint looks identical
 * on every load (and between React StrictMode double-renders).
 */
export function mulberry32(seed) {
  let a = seed >>> 0
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

import { navLinks } from '@/data/siteConfig'
import { palette } from '../palette'

/**
 * Spatial layout of the Digital Universe.
 * Home is the central core; every other nav section is a node on its own
 * slightly tilted orbit. Labels/order come from siteConfig.navLinks, so
 * adding a section there + an entry here is all it takes to add a node.
 *
 *  radius: orbit radius        speed: radians / second
 *  phase:  starting angle      tilt:  orbit plane rotation [x, y, z]
 *  size:   node sphere radius  color: node tint
 */
const orbits = {
  about: { radius: 2.4, speed: 0.12, phase: 0.6, tilt: [0.12, 0, 0.06], size: 0.2, color: palette.blue },
  skills: { radius: 3.2, speed: 0.09, phase: 2.4, tilt: [-0.08, 0, 0.12], size: 0.24, color: palette.cyan },
  projects: { radius: 4.0, speed: 0.07, phase: 4.1, tilt: [0.15, 0, -0.05], size: 0.28, color: palette.blue },
  contact: { radius: 4.8, speed: 0.055, phase: 5.5, tilt: [-0.06, 0, -0.1], size: 0.22, color: palette.cyan },
}

/** All universe entries (core first), each with its 1-based display index. */
export const universeEntries = navLinks.map((link, i) => ({ ...link, index: i + 1 }))

/** Orbiting nodes only (everything except the Home core). */
export const orbitNodes = universeEntries
  .filter((entry) => orbits[entry.id])
  .map((entry) => ({ ...entry, ...orbits[entry.id] }))

export const coreEntry = universeEntries.find((entry) => entry.id === 'home')

/** True if `id` is an orbiting node the camera can focus. */
export const isOrbitNode = (id) => Boolean(orbits[id])

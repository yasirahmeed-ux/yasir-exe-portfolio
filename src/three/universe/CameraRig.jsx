import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'

/** Overview pose for a ~16:9 viewport; pulled back further on narrower ones. */
const OVERVIEW = new Vector3(0, 3.3, 9.6)
const OVERVIEW_ASPECT = 1.6
/**
 * Focus pose relative to the node: pushed outward (radial), swung along the
 * orbit (tangent) so the core sits beside the planet rather than hidden
 * behind it, and lifted slightly.
 */
const FOCUS_RADIAL = 3.2
const FOCUS_TANGENT = 2.4
const FOCUS_HEIGHT = 0.75
/** How far the look target leans from the node toward the core (0 = node). */
const FOCUS_LEAN = 0.18
/** Damping rate: higher = snappier. ~2.4 settles in about a second. */
const LAMBDA = 2.4

// Scratch vectors (module-level: reused every frame, zero allocations)
const desiredPos = new Vector3()
const desiredLook = new Vector3()
const radial = new Vector3()
const tangent = new Vector3()

/**
 * Smooth camera that follows the focused node.
 *
 * Every frame it computes a desired pose:
 *  - focused node: outside the node's orbit and swung along it, slightly
 *    above, looking at the planet (leaning a little toward the core so the
 *    planet AND the sun are framed side by side)
 *  - otherwise:    the overview pose looking at the core
 *
 * …then moves toward it with frame-rate-independent exponential damping
 * (1 - e^(-λ·dt)). Because the target is recomputed every frame, the
 * camera tracks orbiting nodes smoothly and a new selection mid-flight
 * just bends the path: no tweens to cancel, never a jerk.
 *
 * Reduced motion: the camera snaps straight to the pose.
 */
export default function CameraRig({ focusId, nodes, reducedMotion }) {
  const look = useRef(new Vector3())

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const { camera, size } = state
    const node = focusId ? nodes.current[focusId] : null

    if (node) {
      node.getWorldPosition(desiredLook)
      radial.set(desiredLook.x, 0, desiredLook.z).normalize()
      tangent.set(-radial.z, 0, radial.x)
      desiredPos
        .copy(desiredLook)
        .addScaledVector(radial, FOCUS_RADIAL)
        .addScaledVector(tangent, FOCUS_TANGENT)
      desiredPos.y += FOCUS_HEIGHT
      desiredLook.multiplyScalar(1 - FOCUS_LEAN)
    } else {
      // Pull back on narrower viewports; the 0.6 power avoids over-shooting on
      // phones (the orbits are viewed at an angle, so they're wider than tall).
      const fit = Math.pow(Math.max(1, OVERVIEW_ASPECT / (size.width / size.height)), 0.6)
      desiredPos.copy(OVERVIEW).multiplyScalar(fit)
      desiredLook.set(0, 0, 0)
    }

    if (reducedMotion) {
      camera.position.copy(desiredPos)
      look.current.copy(desiredLook)
    } else {
      const k = 1 - Math.exp(-LAMBDA * dt)
      camera.position.lerp(desiredPos, k)
      look.current.lerp(desiredLook, k)
    }
    camera.lookAt(look.current)
  })

  return null
}

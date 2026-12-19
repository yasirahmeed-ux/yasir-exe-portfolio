import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, MathUtils } from 'three'
import { mulberry32 } from './utils/random'
import { particleFragmentShader, particleVertexShader } from './shaders/fxShaders'
import { palette } from './palette'

/**
 * Distributes particles in a flattened shell around the fingerprint,
 * biased behind it so they read as deep space rather than clutter.
 */
function buildParticles(count, seed = 42) {
  const rand = mulberry32(seed)
  const positions = new Float32Array(count * 3)
  const scales = new Float32Array(count)
  const phases = new Float32Array(count)
  const tints = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    // random direction on a sphere
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const s = Math.sqrt(1 - u * u)
    const r = 2.6 + Math.pow(rand(), 0.7) * 5

    positions[i * 3] = Math.cos(theta) * s * r * 1.3
    positions[i * 3 + 1] = Math.sin(theta) * s * r
    positions[i * 3 + 2] = u * r * 0.6 - 1.5

    scales[i] = 0.4 + rand() * 1.0
    phases[i] = rand()
    tints[i] = rand()
  }
  return { positions, scales, phases, tints }
}

/**
 * Floating particle field — one THREE.Points draw call.
 * All per-particle motion (drift, twinkle, depth fade) runs in the vertex
 * shader; the CPU only updates a few uniforms + the parallax offset.
 *
 * Props:
 *  - count: particle count (HeroCanvas passes fewer on small screens)
 *  - intro: ref { particles } faded 0 → 1 by GSAP
 *  - pointer: ref from usePointer — field shifts opposite the pointer for parallax
 */
export default function ParticleField({ count = 520, intro, pointer, reducedMotion }) {
  const group = useRef()
  const clock = useRef(0)
  const material = useRef()
  const { positions, scales, phases, tints } = useMemo(() => buildParticles(count), [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 34 },
      uOpacity: { value: 0 },
      uColorA: { value: new Color(palette.blue) },
      uColorB: { value: new Color(palette.cyan) },
    }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    clock.current += reducedMotion ? 0 : dt
    const p = pointer.current

    const u = material.current.uniforms
    u.uTime.value = clock.current
    u.uPixelRatio.value = state.viewport.dpr
    u.uOpacity.value = intro.current.particles

    // Depth parallax: the field drifts against the pointer (off for reduced motion)
    if (reducedMotion) return
    const g = group.current
    g.position.x = MathUtils.damp(g.position.x, -p.x * 0.35, 2, dt)
    g.position.y = MathUtils.damp(g.position.y, -p.y * 0.25, 2, dt)
    g.rotation.y += dt * 0.015
  })

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          <bufferAttribute attach="attributes-aTint" args={[tints, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color } from 'three'
import { glowFragmentShader, uvVertexShader } from './shaders/fxShaders'
import { palette } from './palette'

/**
 * Soft radial glow behind the fingerprint — a single additive quad that
 * fakes bloom without a post-processing pass (much cheaper on mobile).
 */
export default function CoreGlow({ intro, reducedMotion }) {
  const clock = useRef(0)
  const material = useRef()
  const uniforms = useMemo(
    () => ({
      uInner: { value: new Color(palette.cyan) },
      uOuter: { value: new Color(palette.blueStrong) },
      uIntensity: { value: 0 },
    }),
    [],
  )

  useFrame((_, delta) => {
    clock.current += reducedMotion ? 0 : Math.min(delta, 0.1)
    const breathe = 0.32 + Math.sin(clock.current * 1.1) * 0.05
    material.current.uniforms.uIntensity.value = breathe * intro.current.rig
  })

  return (
    <mesh position-z={-0.4}>
      <planeGeometry args={[5.5, 5.5]} />
      <shaderMaterial
        ref={material}
        vertexShader={uvVertexShader}
        fragmentShader={glowFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  )
}

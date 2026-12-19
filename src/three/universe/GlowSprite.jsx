import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import { AdditiveBlending, Color, MathUtils } from 'three'
import { glowFragmentShader, uvVertexShader } from '../shaders/fxShaders'
import { palette } from '../palette'

/**
 * Camera-facing soft glow (fake bloom) whose intensity eases toward the
 * `intensity` prop. One additive quad, no post-processing.
 */
export default function GlowSprite({ size = 1, color = palette.blue, inner = palette.hot, intensity = 0.5 }) {
  const material = useRef()
  const uniforms = useMemo(
    () => ({
      uInner: { value: new Color(inner) },
      uOuter: { value: new Color(color) },
      uIntensity: { value: 0 },
    }),
    [inner, color],
  )

  useFrame((_, delta) => {
    const u = material.current.uniforms.uIntensity
    u.value = MathUtils.damp(u.value, intensity, 5, Math.min(delta, 0.1))
  })

  return (
    <Billboard>
      <mesh scale={size}>
        <planeGeometry />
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
    </Billboard>
  )
}

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, MathUtils } from 'three'
import { palette } from '../palette'

const SEGMENTS = 128

/** Thin orbit path in the XZ plane; brightens when its node is emphasized. */
export default function OrbitRing({ radius, emphasized }) {
  const material = useRef()

  const positions = useMemo(() => {
    const pts = new Float32Array(SEGMENTS * 3)
    for (let i = 0; i < SEGMENTS; i++) {
      const a = (i / SEGMENTS) * Math.PI * 2
      pts[i * 3] = Math.cos(a) * radius
      pts[i * 3 + 2] = Math.sin(a) * radius
    }
    return pts
  }, [radius])

  useFrame((_, delta) => {
    const m = material.current
    m.opacity = MathUtils.damp(m.opacity, emphasized ? 0.7 : 0.18, 5, Math.min(delta, 0.1))
  })

  return (
    <lineLoop>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        ref={material}
        color={palette.cyan}
        transparent
        opacity={0.18}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </lineLoop>
  )
}

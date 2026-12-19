import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { palette } from './palette'

/**
 * Cinematic three-point-style lighting:
 *  - low cool ambient fill so nothing goes fully black
 *  - soft white-blue key light from the upper right
 *  - electric blue + cyan rim lights that slowly orbit, sweeping
 *    specular highlights across the metal scanner rings
 *
 * (The fingerprint itself is emissive/additive shader work, so lights mainly
 *  shape the metallic HUD — that keeps the light count, and cost, low.)
 */
export default function HeroLights({ reducedMotion }) {
  const blue = useRef()
  const cyan = useRef()
  const clock = useRef(0)

  useFrame((_, delta) => {
    if (reducedMotion) return
    clock.current += Math.min(delta, 0.1)
    const t = clock.current * 0.4
    blue.current.position.set(Math.cos(t) * 3.4, Math.sin(t * 0.7) * 2 + 1, 2.6)
    cyan.current.position.set(Math.cos(t + Math.PI) * 3.4, Math.sin(t * 0.7 + Math.PI) * 2 - 1, 2.6)
  })

  return (
    <>
      <ambientLight color={palette.ambient} intensity={0.25} />
      <directionalLight color="#E0F2FE" position={[3, 4, 5]} intensity={1.1} />
      <pointLight ref={blue} color={palette.blue} position={[-3.4, 1, 2.6]} intensity={22} distance={14} decay={2} />
      <pointLight ref={cyan} color={palette.cyan} position={[3.4, -1, 2.6]} intensity={18} distance={14} decay={2} />
    </>
  )
}

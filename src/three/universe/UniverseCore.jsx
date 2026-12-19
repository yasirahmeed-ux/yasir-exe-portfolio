import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import GlowSprite from './GlowSprite'
import NodeLabel from './NodeLabel'
import HitArea from './HitArea'
import { palette } from '../palette'

/**
 * The central "Home" core: a glowing sphere inside a slowly rotating
 * wireframe shell. Its point light is the universe's sun — it lights the
 * orbiting planets from the inside, giving them a lit side and a dark side.
 */
export default function UniverseCore({ id, index, label, active, hovered, onHover, onSelect, reducedMotion }) {
  const group = useRef()
  const shell = useRef()
  const emphasized = active || hovered

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (!reducedMotion) {
      shell.current.rotation.y += dt * 0.15
      shell.current.rotation.x += dt * 0.05
    }
    const g = group.current
    g.scale.setScalar(MathUtils.damp(g.scale.x, emphasized ? 1.15 : 1, 5, dt))
  })

  return (
    <group ref={group}>
      <pointLight color={palette.hot} intensity={22} distance={22} decay={2} />

      <mesh>
        <icosahedronGeometry args={[0.55, 3]} />
        <meshStandardMaterial
          color={palette.blueStrong}
          emissive={palette.cyan}
          emissiveIntensity={0.9}
          roughness={0.3}
        />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshBasicMaterial color={palette.cyan} wireframe transparent opacity={0.3} />
      </mesh>

      <GlowSprite size={4.5} color={palette.blue} intensity={emphasized ? 0.8 : 0.45} />
      <HitArea id={id} radius={1} onHover={onHover} onSelect={onSelect} />
      <NodeLabel index={index} label={label} offset={1.3} emphasized={emphasized} hovered={hovered} />
    </group>
  )
}

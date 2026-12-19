import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import OrbitRing from './OrbitRing'
import GlowSprite from './GlowSprite'
import NodeLabel from './NodeLabel'
import HitArea from './HitArea'

/**
 * One orbiting section node (About, Skills, ...).
 *
 *   <group rotation={tilt}>      orbit plane
 *     OrbitRing
 *     <group ref={body}>         moves along the orbit each frame
 *       planet sphere (lit by the core's point light) + glow + label + hit area
 *
 * `register(id, body)` hands the moving group to the CameraRig so the
 * camera can follow this node while it orbits.
 * `timeScale` (shared ref) slows every orbit while a node is focused.
 */
export default function UniverseNode({
  id,
  label,
  index,
  radius,
  speed,
  phase,
  tilt,
  size,
  color,
  active,
  hovered,
  register,
  timeScale,
  onHover,
  onSelect,
  reducedMotion,
}) {
  const body = useRef()
  const material = useRef()
  const angle = useRef(phase)
  const emphasized = active || hovered

  const setBody = useCallback(
    (object) => {
      body.current = object
      register(id, object)
    },
    [id, register],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (!reducedMotion) angle.current += dt * speed * timeScale.current

    const a = angle.current
    const b = body.current
    b.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius)

    const scale = MathUtils.damp(b.scale.x, emphasized ? 1.3 : 1, 6, dt)
    b.scale.setScalar(scale)

    const m = material.current
    m.emissiveIntensity = MathUtils.damp(m.emissiveIntensity, emphasized ? 0.95 : 0.4, 6, dt)
  })

  return (
    <group rotation={tilt}>
      <OrbitRing radius={radius} emphasized={emphasized} />
      <group ref={setBody}>
        <mesh>
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial
            ref={material}
            color={color}
            emissive={color}
            emissiveIntensity={0.4}
            roughness={0.35}
            metalness={0.25}
          />
        </mesh>
        <GlowSprite size={size * 7} color={color} intensity={emphasized ? 0.6 : 0.3} />
        <HitArea id={id} radius={Math.max(size * 2.4, 0.5)} onHover={onHover} onSelect={onSelect} />
        <NodeLabel
          index={index}
          label={label}
          offset={size + 0.28}
          emphasized={emphasized}
          hovered={hovered}
        />
      </group>
    </group>
  )
}

import { useCallback, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import { MathUtils } from 'three'
import ParticleField from '../ParticleField'
import UniverseCore from './UniverseCore'
import UniverseNode from './UniverseNode'
import CameraRig from './CameraRig'
import { coreEntry, isOrbitNode, orbitNodes } from './universeLayout'
import { palette } from '../palette'

/** Star field is fully visible here (no intro choreography). */
const STARS_VISIBLE = { current: { particles: 1 } }

/**
 * Everything inside the universe <Canvas>.
 *
 * State flows in from the shared navigation store (via props):
 *  - activeId  → which node is emphasized and focused by the camera
 *  - hoveredId → which node is previewed (from 3D, legend or navbar)
 * and back out through onHover / onSelect.
 */
export default function UniverseScene({
  activeId,
  hoveredId,
  onHover,
  onSelect,
  pointer,
  starCount,
  reducedMotion,
}) {
  const nodes = useRef({}) // id → moving node group (read by CameraRig)
  const timeScale = useRef(1) // orbit speed multiplier
  const [pointerNode, setPointerNode] = useState(null)

  // Only orbiting nodes get a close-up; Home / the hub section = overview.
  const focusId = isOrbitNode(activeId) ? activeId : null

  useCursor(pointerNode !== null)

  const register = useCallback((id, object) => {
    nodes.current[id] = object
  }, [])

  const handleHover = useCallback(
    (id, over) => {
      setPointerNode((current) => (over ? id : current === id ? null : current))
      onHover(over ? id : null)
    },
    [onHover],
  )

  // Slow the whole system while a node is in focus, so the close-up is calm
  useFrame((_, delta) => {
    timeScale.current = MathUtils.damp(timeScale.current, focusId ? 0.25 : 1, 2, Math.min(delta, 0.1))
  })

  return (
    <>
      <ambientLight color={palette.ambient} intensity={0.12} />

      <ParticleField
        count={starCount}
        intro={STARS_VISIBLE}
        pointer={pointer}
        reducedMotion={reducedMotion}
      />

      <UniverseCore
        {...coreEntry}
        active={activeId === coreEntry.id}
        hovered={hoveredId === coreEntry.id}
        onHover={handleHover}
        onSelect={onSelect}
        reducedMotion={reducedMotion}
      />

      {orbitNodes.map((node) => (
        <UniverseNode
          key={node.id}
          {...node}
          active={activeId === node.id}
          hovered={hoveredId === node.id}
          register={register}
          timeScale={timeScale}
          onHover={handleHover}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
        />
      ))}

      <CameraRig focusId={focusId} nodes={nodes} reducedMotion={reducedMotion} />
    </>
  )
}

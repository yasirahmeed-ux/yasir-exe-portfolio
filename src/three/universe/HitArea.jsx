/**
 * Invisible, generously sized sphere that receives pointer events for a
 * node, so small planets are still easy to hover/tap. It draws nothing
 * (colorWrite off) but still raycasts.
 */
export default function HitArea({ id, radius, onHover, onSelect }) {
  return (
    <mesh
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(id, true)
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        onHover(id, false)
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
    >
      <sphereGeometry args={[radius, 12, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
    </mesh>
  )
}

import { Html } from '@react-three/drei'

/**
 * Crisp DOM label pinned above a 3D node (drei <Html>), styled with the
 * site's glass tokens. Real DOM text stays sharp at any DPR.
 *
 * - emphasized (active or hovered): bright border + cyan glow
 * - hovered: reveals a "Select to travel" hint
 * - phones (< 640px, e.g. 375px): idle labels collapse to just the "0N"
 *   chip so neighbouring nodes' names can't overlap; the full name shows
 *   only on the emphasized (active / hovered) node
 *
 * zIndexRange keeps labels BELOW the fixed navbar (z-50) and loader —
 * drei's default z-index is in the millions.
 */
export default function NodeLabel({ index, label, offset, emphasized, hovered }) {
  return (
    <Html position={[0, offset, 0]} center pointerEvents="none" zIndexRange={[20, 0]}>
      <div
        className={`glass pointer-events-none whitespace-nowrap rounded-md px-1.5 py-0.5 text-center font-mono text-[9px] tracking-[0.15em] uppercase sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.2em] transition-all duration-300 select-none ${
          emphasized ? 'border-accent/60 text-fg glow-accent' : 'text-fg-muted opacity-75'
        }`}
      >
        <span className="text-primary">0{index}</span>
        <span className={emphasized ? '' : 'max-sm:hidden'}> {label}</span>
        <span
          className={`block overflow-hidden text-[9px] tracking-[0.15em] text-accent transition-all duration-300 ${
            hovered ? 'mt-0.5 max-h-4 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          Select to travel
        </span>
      </div>
    </Html>
  )
}

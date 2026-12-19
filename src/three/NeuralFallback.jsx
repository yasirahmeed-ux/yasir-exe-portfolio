import { useMemo } from 'react'
import { buildNeuralGraph } from './utils/neuralGraph'

const PAD = 0.7

/**
 * Static SVG drawing of the same neural graph (same builder + seed as the
 * 3D scene). Shown while the 3D chunk loads, or if WebGL is unavailable.
 * No three.js imports.
 */
export default function NeuralFallback() {
  const { nodes, edges, width, height } = useMemo(() => buildNeuralGraph(), [])
  const viewBox = `${-width / 2 - PAD} ${-height / 2 - PAD} ${width + PAD * 2} ${height + PAD * 2}`

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6" aria-hidden="true">
      <svg viewBox={viewBox} className="h-full w-full">
        <g stroke="#3B82F6" strokeOpacity="0.25" strokeWidth="0.015">
          {edges.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={-nodes[a].y} x2={nodes[b].x} y2={-nodes[b].y} />
          ))}
        </g>
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.x}
            cy={-n.y}
            r="0.07"
            fill={n.layer % 2 ? '#22D3EE' : '#3B82F6'}
            fillOpacity="0.85"
          />
        ))}
      </svg>
    </div>
  )
}

import { mulberry32 } from './random'

/**
 * Builds a layered neural-network graph as raw vertex data.
 * Pure JS (no three.js), so the SVG fallback can draw the exact same graph.
 *
 * - Nodes sit in vertical columns (one per layer), centred on the origin,
 *   with a little z jitter for depth when the graph tilts.
 * - Each node connects to a random ~`connectRatio` of the next layer's
 *   nodes (every node keeps at least one outgoing edge).
 *
 * Per-vertex attributes for the shaders:
 *   nodes: aLayer (layer index), aSeed (0–1 random)
 *   edges: aProg (0 at source, 1 at target), aLayer (source layer), aSeed
 */
export function buildNeuralGraph({
  layers = [4, 7, 8, 7, 4],
  width = 6,
  height = 3.6,
  depth = 0.8,
  connectRatio = 0.55,
  seed = 11,
} = {}) {
  const rand = mulberry32(seed)
  const maxCount = Math.max(...layers)
  const spacing = height / (maxCount - 1)

  // ---- nodes
  const nodes = [] // { x, y, z, layer, seed }
  layers.forEach((count, layer) => {
    const x = -width / 2 + (layer * width) / (layers.length - 1)
    for (let i = 0; i < count; i++) {
      nodes.push({
        x,
        y: (i - (count - 1) / 2) * spacing,
        z: (rand() - 0.5) * depth,
        layer,
        seed: rand(),
      })
    }
  })

  // ---- edges between consecutive layers
  const edges = [] // [sourceIndex, targetIndex, seed]
  let offset = 0
  for (let layer = 0; layer < layers.length - 1; layer++) {
    const next = offset + layers[layer]
    for (let a = offset; a < next; a++) {
      let connected = false
      for (let b = next; b < next + layers[layer + 1]; b++) {
        if (rand() < connectRatio) {
          edges.push([a, b, rand()])
          connected = true
        }
      }
      if (!connected) edges.push([a, next + Math.floor(rand() * layers[layer + 1]), rand()])
    }
    offset = next
  }

  // ---- typed arrays for three.js
  const nodePositions = new Float32Array(nodes.length * 3)
  const nodeLayer = new Float32Array(nodes.length)
  const nodeSeed = new Float32Array(nodes.length)
  nodes.forEach((n, i) => {
    nodePositions.set([n.x, n.y, n.z], i * 3)
    nodeLayer[i] = n.layer
    nodeSeed[i] = n.seed
  })

  const edgePositions = new Float32Array(edges.length * 6)
  const edgeProg = new Float32Array(edges.length * 2)
  const edgeLayer = new Float32Array(edges.length * 2)
  const edgeSeed = new Float32Array(edges.length * 2)
  edges.forEach(([a, b, s], i) => {
    const na = nodes[a]
    const nb = nodes[b]
    edgePositions.set([na.x, na.y, na.z, nb.x, nb.y, nb.z], i * 6)
    edgeProg.set([0, 1], i * 2)
    edgeLayer.set([na.layer, na.layer], i * 2)
    edgeSeed.set([s, s], i * 2)
  })

  return {
    layerCount: layers.length,
    width,
    height,
    nodes,
    edges,
    nodeAttributes: { position: nodePositions, layer: nodeLayer, seed: nodeSeed },
    edgeAttributes: { position: edgePositions, prog: edgeProg, layer: edgeLayer, seed: edgeSeed },
  }
}

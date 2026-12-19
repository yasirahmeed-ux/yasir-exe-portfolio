import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, MathUtils, Vector2 } from 'three'
import { buildNeuralGraph } from './utils/neuralGraph'
import {
  neuronFragmentShader,
  neuronVertexShader,
  synapseFragmentShader,
  synapseVertexShader,
} from './shaders/neuralShaders'
import { palette } from './palette'

const SIGNAL_SPEED = 0.28 // wave cycles per second
const REDUCED_MOTION_TIME = 1.4 // frozen time for a static, mid-pulse frame

/**
 * Procedural neural network: glowing neurons (1 Points draw call) joined by
 * synapses (1 LineSegments draw call) that carry signal pulses from the
 * input layer to the output layer. All animation runs in the shaders; the
 * CPU only updates a few uniforms and a damped tilt each frame, with zero
 * per-frame allocations.
 *
 * Pointer: the graph tilts gently toward the pointer, and neurons near it
 * brighten. Reduced motion: time freezes on a static frame and the tilt is
 * disabled (the hover glow stays: it's light, not movement).
 */
export default function NeuralNetwork({ pointer, reducedMotion }) {
  const group = useRef()
  const neuronMat = useRef()
  const clock = useRef(REDUCED_MOTION_TIME)

  const graph = useMemo(() => buildNeuralGraph(), [])
  const { nodeAttributes: nodes, edgeAttributes: edges } = graph

  const shared = useMemo(
    () => ({
      uTime: { value: REDUCED_MOTION_TIME },
      uSpeed: { value: SIGNAL_SPEED },
      uLayers: { value: graph.layerCount },
      uColorA: { value: new Color(palette.blue) },
      uColorB: { value: new Color(palette.cyan) },
    }),
    [graph.layerCount],
  )
  const neuronUniforms = useMemo(
    () => ({
      ...shared,
      uColorHot: { value: new Color(palette.hot) },
      uPixelRatio: { value: 1 },
      uSize: { value: 120 },
      uPointer: { value: new Vector2(99, 99) },
      uHover: { value: 0 },
    }),
    [shared],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    if (!reducedMotion) clock.current += dt
    const p = pointer.current
    const { width, height, dpr } = state.viewport

    // Fit the graph into the viewport
    const scale = Math.min(width / (graph.width + 1.4), height / (graph.height + 1.4))
    const g = group.current
    g.scale.setScalar(scale)

    // Gentle pointer tilt (off for reduced motion)
    const follow = reducedMotion ? 0 : 1
    g.rotation.y = MathUtils.damp(g.rotation.y, follow * p.x * 0.35, 2.5, dt)
    g.rotation.x = MathUtils.damp(g.rotation.x, follow * -p.y * 0.2, 2.5, dt)

    // Uniforms (shared {value} objects → updates both materials)
    const u = neuronMat.current.uniforms
    u.uTime.value = clock.current
    u.uPixelRatio.value = dpr
    u.uPointer.value.set((p.localX * width) / 2 / scale, (p.localY * height) / 2 / scale)
    u.uHover.value = MathUtils.damp(u.uHover.value, p.inside ? 1 : 0, 4, dt)
  })

  const blend = { transparent: true, depthWrite: false, blending: AdditiveBlending }

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edges.position, 3]} />
          <bufferAttribute attach="attributes-aProg" args={[edges.prog, 1]} />
          <bufferAttribute attach="attributes-aLayer" args={[edges.layer, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[edges.seed, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={synapseVertexShader}
          fragmentShader={synapseFragmentShader}
          uniforms={shared}
          {...blend}
        />
      </lineSegments>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodes.position, 3]} />
          <bufferAttribute attach="attributes-aLayer" args={[nodes.layer, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[nodes.seed, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={neuronMat}
          vertexShader={neuronVertexShader}
          fragmentShader={neuronFragmentShader}
          uniforms={neuronUniforms}
          {...blend}
        />
      </points>
    </group>
  )
}

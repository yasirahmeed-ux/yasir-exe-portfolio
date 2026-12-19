import { useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { usePointer } from '@/hooks/usePointer'
import CanvasShell from './CanvasShell'
import NeuralNetwork from './NeuralNetwork'
import NeuralFallback from './NeuralFallback'

const NEURAL_CAMERA = { position: [0, 0, 7], fov: 40, near: 0.1, far: 30 }
const NEURAL_DPR = [1, 1.75]

/**
 * Lazy-loaded host for the neural network scene (shares the three.js chunk
 * with the hero and universe). Decorative and non-interactive: the pointer
 * is tracked on window, so the canvas never blocks touch scrolling.
 */
export default function NeuralCanvas() {
  const containerRef = useRef(null)
  const pointer = usePointer(containerRef)
  const reducedMotion = useReducedMotion() ?? false

  return (
    <CanvasShell
      containerRef={containerRef}
      camera={NEURAL_CAMERA}
      dprRange={NEURAL_DPR}
      fallback={<NeuralFallback />}
    >
      <NeuralNetwork pointer={pointer} reducedMotion={reducedMotion} />
    </CanvasShell>
  )
}

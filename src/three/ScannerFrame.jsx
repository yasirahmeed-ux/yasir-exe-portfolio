import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color } from 'three'
import { buildScannerTicks } from './utils/fingerprintGeometry'
import { scanlineFragmentShader, uvVertexShader } from './shaders/fxShaders'
import { palette } from './palette'

const RING_RADIUS = 2.02
const SCAN_WIDTH = 4.2

/**
 * Biometric scanner HUD around the fingerprint:
 *  - two metallic rings (the only lit meshes — they catch the coloured
 *    point lights from HeroLights for cinematic specular highlights)
 *  - a rotating ring of tick marks + diagonal brackets
 *  - a horizontal scan line clipped to the inside of the ring
 *
 * `scanY` is the shared uniform object from DigitalFingerprint, so the scan
 * line and the ridge highlight always stay in sync.
 */
export default function ScannerFrame({ scanY, intro, reducedMotion }) {
  const ticks = useRef()
  const tickMat = useRef()
  const ringMat = useRef()
  const bezelMat = useRef()
  const scan = useRef()
  const scanMat = useRef()

  const tickPositions = useMemo(() => buildScannerTicks(), [])
  const scanUniforms = useMemo(
    () => ({
      uHalf: { value: RING_RADIUS },
      uWidth: { value: SCAN_WIDTH },
      uOpacity: { value: 0 },
      uColor: { value: new Color(palette.cyan) },
    }),
    [],
  )

  useFrame((_, delta) => {
    const { rig, reveal } = intro.current
    const dt = Math.min(delta, 0.1)

    if (!reducedMotion) ticks.current.rotation.z -= dt * 0.08
    tickMat.current.opacity = 0.5 * rig
    ringMat.current.opacity = rig
    bezelMat.current.opacity = rig

    // Scan line follows the shared uniform, clipped to the ring's chord
    const y = scanY.value
    const inside = Math.abs(y) < RING_RADIUS
    scan.current.visible = inside
    if (inside) {
      scan.current.position.y = y
      const u = scanMat.current.uniforms
      u.uHalf.value = Math.sqrt(RING_RADIUS * RING_RADIUS - y * y)
      u.uOpacity.value = reveal
    }
  })

  return (
    <group>
      {/* Inner glowing ring */}
      <mesh>
        <torusGeometry args={[RING_RADIUS, 0.014, 12, 160]} />
        <meshStandardMaterial
          ref={ringMat}
          color={palette.metal}
          metalness={0.9}
          roughness={0.25}
          emissive={palette.blueStrong}
          emissiveIntensity={0.35}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Outer metal bezel */}
      <mesh position-z={-0.06}>
        <torusGeometry args={[2.12, 0.035, 16, 180]} />
        <meshStandardMaterial
          ref={bezelMat}
          color="#334155"
          metalness={0.85}
          roughness={0.35}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Rotating ticks + brackets */}
      <lineSegments ref={ticks}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[tickPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={tickMat}
          color={palette.cyan}
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>

      {/* Scan line */}
      <mesh ref={scan} position-z={0.12} visible={false}>
        <planeGeometry args={[SCAN_WIDTH, 0.4]} />
        <shaderMaterial
          ref={scanMat}
          vertexShader={uvVertexShader}
          fragmentShader={scanlineFragmentShader}
          uniforms={scanUniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

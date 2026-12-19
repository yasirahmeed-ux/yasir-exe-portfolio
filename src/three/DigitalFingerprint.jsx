import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, MathUtils, Vector2 } from 'three'
import { buildFingerprint } from './utils/fingerprintGeometry'
import { fingerprintFragmentShader, fingerprintVertexShader } from './shaders/fingerprintShader'
import ScannerFrame from './ScannerFrame'
import CoreGlow from './CoreGlow'
import { palette } from './palette'

/**
 * World-space diameter reserved for the fingerprint + HUD when fitting the
 * viewport. Tick ring + brackets reach r≈2.45 and the pointer tilt adds a
 * little more, so 5.75 (≈0.89× the original 5.1 framing) keeps the bottom
 * of the ring clear of the #hero-canvas-slot edge.
 */
const SCENE_DIAMETER = 5.75

/**
 * The procedural biometric core.
 *
 * Scene graph:
 *   tilt group  — rotates toward the pointer (x/y)
 *     rig group — intro choreography: scale, z push-in, unwind rotation
 *       CoreGlow      soft radial glow behind the print
 *       lineSegments  fingerprint ridges (1 draw call)
 *       points        glowing beads on the ridges (1 draw call)
 *       ScannerFrame  metal rings, rotating ticks, scan line
 *
 * Props:
 *  - intro:   ref { rig, reveal } animated 0 → 1 by GSAP (see HeroScene)
 *  - pointer: ref from usePointer (window + canvas-local coordinates)
 *  - reducedMotion: freezes the idle animation clock and disables pointer
 *                   tilt (the hover glow stays — it's light, not movement)
 */
export default function DigitalFingerprint({ intro, pointer, reducedMotion }) {
  const tilt = useRef()
  const rig = useRef()
  const lineMat = useRef()
  const clock = useRef(0)

  const { line, dots } = useMemo(() => buildFingerprint(), [])

  // Uniforms shared by the line + point materials (same objects → updated once)
  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uScanY: { value: 99 },
      uPointer: { value: new Vector2(99, 99) },
      uHover: { value: 0 },
      uPixelRatio: { value: 1 },
      uColorA: { value: new Color(palette.blue) },
      uColorB: { value: new Color(palette.cyan) },
      uColorHot: { value: new Color(palette.hot) },
    }),
    [],
  )
  const lineUniforms = useMemo(() => ({ ...shared, uOpacity: { value: 1 }, uSize: { value: 0 } }), [shared])
  const dotUniforms = useMemo(() => ({ ...shared, uOpacity: { value: 1 }, uSize: { value: 30 } }), [shared])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1) // avoid jumps after a background tab
    clock.current += reducedMotion ? 0 : dt
    const t = clock.current
    const { rig: r, reveal } = intro.current
    const p = pointer.current
    const { width, height, dpr } = state.viewport

    // ---- Intro rig: push in from depth, scale up, unwind rotation
    const fit = Math.min(width, height) / SCENE_DIAMETER
    const scale = fit * (0.8 + 0.2 * r)
    rig.current.scale.setScalar(scale)
    rig.current.position.z = (1 - r) * -3
    rig.current.rotation.z = (1 - r) * -0.8 + Math.sin(t * 0.15) * 0.03

    // ---- Pointer tilt (+ slow idle sway), critically damped for smoothness.
    //      Reduced motion: no pointer-driven movement (the clock is frozen too,
    //      so the sway terms are constant) → the print stays still.
    const follow = reducedMotion ? 0 : 1
    const g = tilt.current
    g.rotation.y = MathUtils.damp(g.rotation.y, follow * (p.x * 0.38 + Math.sin(t * 0.3) * 0.08), 3, dt)
    g.rotation.x = MathUtils.damp(g.rotation.x, follow * (-p.y * 0.28 + Math.cos(t * 0.25) * 0.05), 3, dt)

    // ---- Shader uniforms (via the material ref; the {value} objects are
    //      shared with the points material, so this updates both)
    const u = lineMat.current.uniforms
    u.uTime.value = t
    u.uReveal.value = reveal
    u.uScanY.value = reducedMotion ? 99 : Math.sin(t * 0.7) * 1.7
    u.uPixelRatio.value = dpr
    // canvas-local pointer → fingerprint-local units (rotation ignored; it's subtle)
    u.uPointer.value.set((p.localX * width) / 2 / scale, (p.localY * height) / 2 / scale)
    u.uHover.value = MathUtils.damp(u.uHover.value, p.inside ? 1 : 0, 4, dt)
  })

  const materialProps = {
    vertexShader: fingerprintVertexShader,
    fragmentShader: fingerprintFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  }

  return (
    <group ref={tilt}>
      <group ref={rig}>
        <CoreGlow intro={intro} reducedMotion={reducedMotion} />

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[line.position, 3]} />
            <bufferAttribute attach="attributes-aRidge" args={[line.ridge, 1]} />
            <bufferAttribute attach="attributes-aAngle" args={[line.angle, 1]} />
          </bufferGeometry>
          <shaderMaterial ref={lineMat} {...materialProps} uniforms={lineUniforms} />
        </lineSegments>

        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[dots.position, 3]} />
            <bufferAttribute attach="attributes-aRidge" args={[dots.ridge, 1]} />
            <bufferAttribute attach="attributes-aAngle" args={[dots.angle, 1]} />
          </bufferGeometry>
          <shaderMaterial {...materialProps} uniforms={dotUniforms} defines={{ USE_POINTS: '' }} />
        </points>

        <ScannerFrame scanY={shared.uScanY} intro={intro} reducedMotion={reducedMotion} />
      </group>
    </group>
  )
}

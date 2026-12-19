import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import HeroLights from './HeroLights'
import ParticleField from './ParticleField'
import DigitalFingerprint from './DigitalFingerprint'

/**
 * Everything that lives inside the <Canvas>, plus the intro choreography.
 *
 * Intro: GSAP tweens a plain object of 0 → 1 progress values. Scene
 * components read it every frame in useFrame. GSAP owns the timing and
 * easing, useFrame owns the rendering, and React never re-renders
 * during the animation.
 *
 *   0.00s  rig       — fingerprint pushes in from depth & unwinds (expo.out)
 *   0.15s  particles — star field fades in
 *   0.35s  reveal    — ridges draw from the core outward with a hot edge
 */
export default function HeroScene({ active, reducedMotion, pointer, particleCount, onReady }) {
  const intro = useRef({ rig: 0, reveal: 0, particles: 0 })

  // Tell the app the scene is mounted and its first frame has rendered
  // (shaders compiled) so the loading screen can safely fade out.
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady?.())
    return () => cancelAnimationFrame(id)
  }, [onReady])

  useEffect(() => {
    if (!active) return
    const state = intro.current

    if (reducedMotion) {
      // No choreography: show the final composition immediately.
      gsap.set(state, { rig: 1, reveal: 1, particles: 1 })
      return
    }

    const tl = gsap.timeline()
    tl.to(state, { rig: 1, duration: 2.4, ease: 'expo.out' }, 0)
      .to(state, { particles: 1, duration: 2, ease: 'power2.out' }, 0.15)
      .to(state, { reveal: 1, duration: 2.6, ease: 'power2.inOut' }, 0.35)

    return () => tl.kill()
  }, [active, reducedMotion])

  return (
    <>
      <HeroLights reducedMotion={reducedMotion} />
      <ParticleField
        count={particleCount}
        intro={intro}
        pointer={pointer}
        reducedMotion={reducedMotion}
      />
      <DigitalFingerprint intro={intro} pointer={pointer} reducedMotion={reducedMotion} />
    </>
  )
}

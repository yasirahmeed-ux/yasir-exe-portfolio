/**
 * Shared shader for the fingerprint ridges.
 * Used twice: once for the LineSegments (thin ridges) and once for Points
 * (glowing beads) — the `USE_POINTS` define switches on point sizing and a
 * soft round sprite.
 *
 * Effects (all computed per-vertex, so it's cheap):
 *  - breathing : ridges expand/contract in a wave travelling outward
 *  - reveal    : intro draws ridges from the core outward with a bright edge
 *  - pulse     : periodic energy ring travelling from core to edge
 *  - scan      : horizontal scanner line brightens ridges it passes
 *  - hover     : ridges near the pointer light up
 *  - shimmer   : subtle per-ridge flicker along the angle
 */

export const fingerprintVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uScanY;
  uniform vec2  uPointer;
  uniform float uHover;
  uniform float uPixelRatio;
  uniform float uSize;

  attribute float aRidge;
  attribute float aAngle;

  varying float vRidge;
  varying float vGlow;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Breathing wave
    p.xy *= 1.0 + sin(uTime * 1.1 - aRidge * 5.0) * 0.012;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Intro reveal: core → outside, with a hot leading edge
    float front = uReveal * 1.15;
    vAlpha = 1.0 - smoothstep(front - 0.15, front, aRidge);
    float edge = exp(-pow((aRidge - front + 0.06) * 14.0, 2.0))
               * (1.0 - smoothstep(0.85, 1.0, uReveal));

    // Energy pulse travelling outward every ~6s
    float pulse = exp(-pow((aRidge - fract(uTime * 0.16) * 1.3 + 0.15) * 9.0, 2.0));

    // Horizontal scanner line
    float scan = exp(-pow((p.y - uScanY) * 7.0, 2.0));

    // Pointer proximity
    vec2 d = p.xy - uPointer;
    float hover = exp(-dot(d, d) * 4.0) * uHover;

    float shimmer = 0.5 + 0.5 * sin(aAngle * 7.0 + uTime * 1.5 + aRidge * 20.0);

    vGlow = edge * 1.4 + pulse * 0.7 + scan * 0.8 + hover * 0.9 + shimmer * 0.12;
    vRidge = aRidge;

    #ifdef USE_POINTS
      gl_PointSize = uSize * uPixelRatio * (0.6 + vGlow * 0.7) / -mv.z;
    #endif
  }
`

export const fingerprintFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorHot;
  uniform float uOpacity;

  varying float vRidge;
  varying float vGlow;
  varying float vAlpha;

  void main() {
    float a = vAlpha * uOpacity;

    #ifdef USE_POINTS
      float dist = length(gl_PointCoord - 0.5);
      if (dist > 0.5) discard;
      a *= smoothstep(0.5, 0.0, dist);
    #endif

    if (a < 0.002) discard;

    // Electric blue core → cyan rim, pushed toward white-hot where glowing
    vec3 col = mix(uColorA, uColorB, smoothstep(0.1, 0.9, vRidge));
    col = mix(col, uColorHot, clamp(vGlow * 0.6, 0.0, 1.0));
    a *= 0.45 + min(vGlow, 1.5) * 0.6;

    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`

/**
 * Small utility shaders: particles, scanner line, and the soft core glow
 * (a cheap stand-in for post-processing bloom).
 */

/** Passes UVs through — shared by the plane-based effects. */
export const uvVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// ---------------------------------------------------------------- particles
export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uOpacity;

  attribute float aScale;
  attribute float aPhase;
  attribute float aTint;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 p = position;
    // gentle individual drift
    p.y += sin(uTime * 0.35 + aPhase * 6.2831) * 0.12;
    p.x += cos(uTime * 0.25 + aPhase * 4.0) * 0.08;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio / -mv.z;

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase * 20.0);
    float depthFade = smoothstep(14.0, 4.0, -mv.z);
    vAlpha = twinkle * depthFade * uOpacity;
    vTint = aTint;
  }
`

export const particleFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vAlpha;
  varying float vTint;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;
    float a = smoothstep(0.5, 0.0, dist) * vAlpha;

    vec3 col = mix(uColorA, uColorB, vTint);
    col = mix(col, vec3(1.0), step(0.92, vTint) * 0.6); // a few near-white stars

    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`

// ---------------------------------------------------------------- scan line
export const scanlineFragmentShader = /* glsl */ `
  uniform float uHalf;     // half-width of the chord inside the scanner ring
  uniform float uWidth;    // plane width in world units
  uniform float uOpacity;
  uniform vec3  uColor;
  varying vec2 vUv;

  void main() {
    float x = (vUv.x - 0.5) * uWidth;
    float edge = 1.0 - smoothstep(uHalf * 0.7, uHalf, abs(x));
    float y = abs(vUv.y - 0.5) * 2.0;
    float core = exp(-y * y * 120.0);
    float halo = exp(-y * y * 8.0) * 0.25;
    float a = (core + halo) * edge * uOpacity * 0.7;
    if (a < 0.002) discard;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`

// ---------------------------------------------------------------- core glow
export const glowFragmentShader = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(1.0 - d, 0.0), 2.2) * uIntensity;
    if (a < 0.002) discard;
    gl_FragColor = vec4(mix(uInner, uOuter, d), a);
    #include <colorspace_fragment>
  }
`

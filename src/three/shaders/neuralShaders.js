/**
 * Neural network shaders.
 *
 * A single "signal wave" sweeps through the layers from input to output:
 *   s = fract(uTime * uSpeed) * (uLayers + 1) - 0.5    (position in layer units)
 * - an edge leaving layer L carries a pulse at progress (s - L) along it
 * - a node in layer L flares when the wave arrives (s ≈ L)
 * Each wave cycle a different random subset of edges "fires", so the
 * network looks like it's running a new inference every pass.
 */

const waveChunk = /* glsl */ `
  float wavePosition(float time, float speed, float layers) {
    return fract(time * speed) * (layers + 1.0) - 0.5;
  }
`

// ------------------------------------------------------------------ nodes
export const neuronVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uLayers;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec2  uPointer;
  uniform float uHover;

  attribute float aLayer;
  attribute float aSeed;

  varying float vGlow;
  varying float vLayer;

  ${waveChunk}

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float s = wavePosition(uTime, uSpeed, uLayers);
    float arrive = exp(-pow((s - aLayer) * 2.5, 2.0));
    float idle = 0.5 + 0.5 * sin(uTime * 1.7 + aSeed * 30.0);
    vec2 d = position.xy - uPointer;
    float hover = exp(-dot(d, d) * 1.5) * uHover;

    vGlow = arrive * 1.2 + idle * 0.15 + hover;
    vLayer = aLayer / max(uLayers - 1.0, 1.0);
    gl_PointSize = uSize * uPixelRatio * (1.0 + vGlow * 0.6) / -mv.z;
  }
`

export const neuronFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorHot;

  varying float vGlow;
  varying float vLayer;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.16, 0.08, d);
    float halo = pow(smoothstep(0.5, 0.0, d), 2.0) * 0.6;

    vec3 col = mix(uColorA, uColorB, vLayer);
    col = mix(col, uColorHot, clamp(vGlow * 0.5, 0.0, 1.0));
    float a = core + halo * (0.35 + vGlow);

    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`

// ------------------------------------------------------------------ edges
export const synapseVertexShader = /* glsl */ `
  attribute float aProg;
  attribute float aLayer;
  attribute float aSeed;

  varying float vProg;
  varying float vLayer;
  varying float vSeed;

  void main() {
    vProg = aProg;
    vLayer = aLayer;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const synapseFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uLayers;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vProg;
  varying float vLayer;
  varying float vSeed;

  ${waveChunk}

  void main() {
    float s = wavePosition(uTime, uSpeed, uLayers);
    float pulse = exp(-pow((vProg - (s - vLayer)) * 8.0, 2.0));

    // a different ~55% of edges fire on each wave cycle
    float cycle = floor(uTime * uSpeed);
    float fires = step(0.45, fract(sin((vSeed * 17.0 + cycle) * 91.7) * 43758.5453));

    vec3 col = mix(uColorA, uColorB, vProg);
    float a = 0.07 + pulse * fires * 0.9;

    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`

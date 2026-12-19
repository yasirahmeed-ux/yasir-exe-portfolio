/**
 * Feature-detect WebGL before mounting the R3F <Canvas>.
 * The probe context is released immediately so it doesn't count against the
 * browser's limit on active WebGL contexts.
 */
export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

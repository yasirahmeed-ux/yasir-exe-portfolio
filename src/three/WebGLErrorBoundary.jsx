import { Component } from 'react'

/**
 * Catches anything thrown while loading or rendering the 3D scene (a failed
 * lazy chunk, shader compile error, lost GPU, ...) and shows `fallback`
 * instead of blanking the whole page.
 *
 * Kept free of three.js imports so it can wrap the lazily-loaded canvas.
 */
export default class WebGLErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.warn('[HeroCanvas] 3D scene unavailable, showing fallback.', error)
    this.props.onError?.(error)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

import { createContext, useContext } from 'react'

/**
 * Shared navigation state (provided by <NavigationProvider>):
 *
 *  - activeId:      section currently in view (scroll-spy) or being travelled to
 *  - hoveredId:     section being previewed (3D node, legend button or nav link)
 *  - setHoveredId:  set/clear the preview
 *  - navigateTo(id, { delay, instant }): highlight `id` immediately, then
 *                   scroll to it after `delay` ms (lets the 3D camera fly
 *                   first). `instant` (or reduced motion) skips smoothing.
 */
export const NavigationContext = createContext(null)

export function useNavigation() {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useNavigation must be used inside <NavigationProvider>')
  return ctx
}

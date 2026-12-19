import { useNavigation } from '@/hooks/useNavigation'

/**
 * In-page link to a section. Behaves like a normal `<a href="#id">`
 * (works without JS, middle/cmd-click still open normally), but on a plain
 * click it routes through `navigateTo` so the navbar, scroll-spy and 3D
 * universe all stay in sync. Hovering/focusing previews the matching node.
 */
export default function SectionLink({ to, onNavigate, children, ...rest }) {
  const { navigateTo, setHoveredId } = useNavigation()

  const handleClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    e.preventDefault()
    navigateTo(to)
    onNavigate?.()
  }

  const preview = () => setHoveredId(to)
  const clearPreview = () => setHoveredId(null)

  return (
    <a
      href={`#${to}`}
      onClick={handleClick}
      onMouseEnter={preview}
      onMouseLeave={clearPreview}
      onFocus={preview}
      onBlur={clearPreview}
      {...rest}
    >
      {children}
    </a>
  )
}

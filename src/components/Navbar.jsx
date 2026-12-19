import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import BrandMark from '@/components/BrandMark'
import SectionLink from '@/components/SectionLink'
import { navLinks } from '@/data/siteConfig'
import { useNavigation } from '@/hooks/useNavigation'
import { useScrolled } from '@/hooks/useScrolled'

/**
 * Fixed top navigation.
 * - Transparent at the top of the page, switches to glass after scrolling.
 * - Desktop: inline links. Mobile: animated dropdown panel.
 * - Active link follows the shared navigation state (scroll-spy + 3D
 *   universe selections), exposed to assistive tech via aria-current.
 * - Links go through SectionLink → navigateTo, so clicking here also flies
 *   the universe camera, and hovering previews the matching 3D node.
 */
export default function Navbar() {
  const scrolled = useScrolled()
  const { activeId } = useNavigation()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)

  // Close the mobile menu on Escape and return focus to the toggle
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? 'glass border-x-0 border-t-0' : 'border-b border-transparent'
      }`}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8"
        aria-label="Primary"
      >
        <SectionLink to="home" className="text-lg" onNavigate={close} aria-label="YASIR.EXE — home">
          <BrandMark />
        </SectionLink>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ id, label }) => {
            const active = activeId === id
            return (
              <li key={id}>
                <SectionLink
                  to={id}
                  aria-current={active ? 'location' : undefined}
                  className={`group relative rounded-md px-4 py-2 font-mono text-sm transition-colors ${
                    active ? 'text-fg' : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {label}
                  {/* underline glow: on hover, and persistent when active */}
                  <span
                    className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-linear-to-r from-primary to-accent transition-transform duration-300 group-hover:scale-x-100 ${
                      active ? 'scale-x-100 shadow-glow-accent' : 'scale-x-0'
                    }`}
                  />
                </SectionLink>
              </li>
            )
          })}
        </ul>

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          className="rounded-md p-2 text-fg-muted transition-colors hover:text-fg md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden px-5 md:hidden"
          >
            {navLinks.map(({ id, label }, i) => {
              const active = activeId === id
              return (
                <li key={id} className="border-t border-line first:border-t-0">
                  <SectionLink
                    to={id}
                    onNavigate={close}
                    aria-current={active ? 'location' : undefined}
                    className={`flex items-center gap-3 py-4 font-mono text-sm transition-colors hover:text-accent ${
                      active ? 'text-accent' : 'text-fg-muted'
                    }`}
                  >
                    <span className="text-xs text-primary">0{i + 1}</span>
                    {label}
                  </SectionLink>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

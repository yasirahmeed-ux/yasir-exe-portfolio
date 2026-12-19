/**
 * Central site content. Edit values here instead of inside components.
 *
 * NOTE: Social URLs and the contact email are intentionally left as
 * placeholders ('#' / ''). Replace them with your real details — the UI
 * shows a "coming soon" state until then, never a dead link.
 */

export const siteConfig = {
  brand: 'YASIR.EXE',
  name: 'Yasir Ahmad',
  title: 'The Digital Universe',
  tagline:
    'Visually rich, spatial web experiences — 3D design, animation and interactive creative development.',
  /** Inbox for the contact form (opens the visitor's email app). */
  contactEmail: '', // TODO: e.g. 'you@example.com'
}

/** Section anchors — must match the `id` on each section in App.jsx. */
export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

/**
 * Every section the scroll-spy watches. Includes the sections that aren't
 * nav links (the universe hub and the command center) so the navbar shows
 * nothing "active" while one of them is in view.
 */
export const sectionIds = ['home', 'universe', ...navLinks.slice(1).map((l) => l.id), 'command-center']

/** `icon` keys map to components in src/components/icons/SocialIcon.jsx */
export const socialLinks = [
  { label: 'GitHub', icon: 'github', href: '#' }, // TODO: add your GitHub URL
  { label: 'LinkedIn', icon: 'linkedin', href: '#' }, // TODO: add your LinkedIn URL
  { label: 'Email', icon: 'mail', href: '#' }, // TODO: e.g. 'mailto:you@example.com'
]

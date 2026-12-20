import { gmailComposeUrl } from './links.js'

/**
 * Central site content. Edit values here instead of inside components.
 *
 * Any link left as '#' (or '') is treated as "not supplied yet": the UI
 * shows a "coming soon" state instead of a dead link.
 */

export const siteConfig = {
  brand: 'YASIR.EXE',
  name: 'Yasir Ahmad',
  title: 'The Digital Universe',
  tagline:
    'Visually rich, spatial web experiences — 3D design, animation and interactive creative development.',
  /** Inbox for the contact form (opens the visitor's email app). */
  contactEmail: 'yasirahmeed.999@gmail.com',
  /**
   * Public URL of the deployed site, no trailing slash. Used for absolute
   * social-share (Open Graph) tags at build time. Optional on Vercel/Netlify,
   * which provide their URL automatically — set it for a custom domain.
   */
  siteUrl: '', // TODO: e.g. 'https://your-domain.com'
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

/**
 * `icon` keys map to components in src/components/icons/SocialIcon.jsx.
 * `email` marks the Email entry: its href opens Gmail compose in a new tab,
 * and the UI adds a separate copy-address button next to it.
 */
export const socialLinks = [
  { label: 'GitHub', icon: 'github', href: 'https://github.com/yasirahmeed-ux' },
  { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/yasir-ahmad-060195438' },
  {
    label: 'Email',
    icon: 'mail',
    href: gmailComposeUrl(siteConfig.contactEmail),
    email: siteConfig.contactEmail,
  },
]

import {
  BookOpen,
  Boxes,
  CodeXml,
  Database,
  Fingerprint,
  GraduationCap,
  Languages,
  Orbit,
  School,
} from 'lucide-react'

/**
 * Resolves the icon names used in src/data/portfolioData.js to lucide
 * components. An explicit map (instead of `import * as icons`) keeps
 * tree-shaking working — only these icons end up in the bundle.
 */
const icons = { BookOpen, Boxes, CodeXml, Database, Fingerprint, GraduationCap, Languages, Orbit, School }

export default function Icon({ name, size = 20, className = '' }) {
  const Component = icons[name]
  return Component ? <Component size={size} className={className} aria-hidden="true" /> : null
}

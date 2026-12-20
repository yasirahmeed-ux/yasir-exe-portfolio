import SocialIcon from '@/components/icons/SocialIcon'
import CopyButton from '@/components/CopyButton'
import { socialLinks } from '@/data/siteConfig'
import { isExternalUrl, isPlaceholderUrl } from '@/data/links'

const base =
  'glass flex items-center justify-center gap-2 rounded-full text-fg-muted transition-all duration-300'
const interactive = 'hover:text-accent hover:glow-accent'

/**
 * Social links from siteConfig.
 *  - https links open in a new tab (noopener noreferrer)
 *  - the Email entry (has `email`) opens Gmail compose in a new tab; in the
 *    labeled variant a small separate button copies the address (the footer
 *    renders its own copy button next to the icons)
 *  - '#' placeholders render as a dimmed "coming soon" badge, never a dead link
 *
 * variant="icon":    round icon buttons (footer)
 * variant="labeled": icon + label pills (contact section)
 */
export default function SocialLinks({ variant = 'icon', className = '' }) {
  const labeled = variant === 'labeled'
  const size = labeled ? 'px-4 py-2 text-sm' : 'size-10'
  const iconSize = labeled ? 16 : 18

  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {socialLinks.map(({ label, icon, href, email }) => {
        const pending = isPlaceholderUrl(href)

        if (pending) {
          return (
            <li key={label}>
              <span
                className={`${base} ${size} cursor-not-allowed opacity-50`}
                title={`${label} — coming soon`}
                aria-label={`${label} (coming soon)`}
              >
                <SocialIcon name={icon} size={iconSize} />
                {labeled && <span>{label}</span>}
                {labeled && <span className="font-mono text-[10px] text-fg-muted/70">soon</span>}
              </span>
            </li>
          )
        }

        const external = isExternalUrl(href)
        return (
          <li key={label} className="flex items-center gap-1.5">
            <a
              href={href}
              aria-label={email ? `Email ${email} in Gmail (opens in a new tab)` : label}
              title={email ? `${email} — compose in Gmail` : undefined}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className={`${base} ${size} ${interactive}`}
            >
              <SocialIcon name={icon} size={iconSize} />
              {labeled && <span>{label}</span>}
            </a>
            {email && labeled && <CopyButton text={email} label="Copy email address" variant="mini" />}
          </li>
        )
      })}
    </ul>
  )
}

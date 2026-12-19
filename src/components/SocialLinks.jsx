import { Check } from 'lucide-react'
import SocialIcon from '@/components/icons/SocialIcon'
import MailtoLink from '@/components/MailtoLink'
import { socialLinks } from '@/data/siteConfig'
import { isExternalUrl, isPlaceholderUrl } from '@/data/links'

const base =
  'glass flex items-center justify-center gap-2 rounded-full text-fg-muted transition-all duration-300'
const interactive = 'hover:text-accent hover:glow-accent'

/**
 * Social links from siteConfig.
 *  - https links open in a new tab (noopener noreferrer)
 *  - mailto links stay in the same tab AND copy the address on click with
 *    "Copied!" feedback (MailtoLink) — so they work even without a default
 *    mail app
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
      {socialLinks.map(({ label, icon, href }) => {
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

        if (href.startsWith('mailto:')) {
          const address = href.replace(/^mailto:/, '')
          return (
            <li key={label}>
              <MailtoLink
                href={href}
                badge={!labeled}
                aria-label={`${label}: ${address} (opens your mail app and copies the address)`}
                title={`${address} — click to email & copy`}
                className={`${base} ${size} ${interactive}`}
              >
                {(copied) => (
                  <>
                    {copied ? (
                      <Check size={iconSize} className="text-accent" aria-hidden="true" />
                    ) : (
                      <SocialIcon name={icon} size={iconSize} />
                    )}
                    {labeled && <span className={copied ? 'text-accent' : ''}>{copied ? 'Copied!' : label}</span>}
                  </>
                )}
              </MailtoLink>
            </li>
          )
        }

        const external = isExternalUrl(href)
        return (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className={`${base} ${size} ${interactive}`}
            >
              <SocialIcon name={icon} size={iconSize} />
              {labeled && <span>{label}</span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

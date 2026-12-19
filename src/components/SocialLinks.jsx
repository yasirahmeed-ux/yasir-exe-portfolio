import SocialIcon from '@/components/icons/SocialIcon'
import { socialLinks } from '@/data/siteConfig'
import { isExternalUrl, isPlaceholderUrl } from '@/data/links'

const base =
  'glass flex items-center justify-center gap-2 rounded-full text-fg-muted transition-all duration-300'

/**
 * Social links from siteConfig. Links whose URL hasn't been supplied yet
 * ('#') render as a dimmed, non-interactive "coming soon" badge instead of
 * a dead link.
 *
 * variant="icon":    round icon buttons (footer)
 * variant="labeled": icon + label pills (contact section)
 */
export default function SocialLinks({ variant = 'icon', className = '' }) {
  const labeled = variant === 'labeled'
  const size = labeled ? 'px-4 py-2 text-sm' : 'size-10'

  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {socialLinks.map(({ label, icon, href }) => {
        const pending = isPlaceholderUrl(href)
        const content = (
          <>
            <SocialIcon name={icon} size={labeled ? 16 : 18} />
            {labeled && <span>{label}</span>}
            {labeled && pending && <span className="font-mono text-[10px] text-fg-muted/70">soon</span>}
          </>
        )

        return (
          <li key={label}>
            {pending ? (
              <span
                className={`${base} ${size} cursor-not-allowed opacity-50`}
                title={`${label} — coming soon`}
                aria-label={`${label} (coming soon)`}
              >
                {content}
              </span>
            ) : (
              <a
                href={href}
                aria-label={label}
                target={isExternalUrl(href) ? '_blank' : undefined}
                rel={isExternalUrl(href) ? 'noopener noreferrer' : undefined}
                className={`${base} ${size} hover:text-accent hover:glow-accent`}
              >
                {content}
              </a>
            )}
          </li>
        )
      })}
    </ul>
  )
}

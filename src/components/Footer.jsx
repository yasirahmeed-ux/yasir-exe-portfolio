import BrandMark from '@/components/BrandMark'
import SocialLinks from '@/components/SocialLinks'
import CopyButton from '@/components/CopyButton'
import { siteConfig } from '@/data/siteConfig'

// Computed once at module load (keeps render pure).
const year = new Date().getFullYear()

/** Minimal footer: wordmark, copyright, social links (from src/data). */
export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface/40">
      {/* sm:pr-24 keeps the social icons clear of the floating assistant button */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 py-8 sm:flex-row sm:pr-24 sm:pl-8">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <BrandMark cursor={false} className="text-sm" />
          <p className="font-mono text-xs text-fg-muted">
            © {year} {siteConfig.name}. All rights reserved.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SocialLinks />
          {/* mailto does nothing without a default mail app → one-click copy fallback */}
          {siteConfig.contactEmail && (
            <CopyButton text={siteConfig.contactEmail} label="Copy email address" variant="icon" />
          )}
        </div>
      </div>
    </footer>
  )
}

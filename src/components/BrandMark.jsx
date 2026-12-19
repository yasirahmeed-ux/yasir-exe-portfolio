import { siteConfig } from '@/data/siteConfig'

/**
 * The YASIR.EXE wordmark: "YASIR" + gradient ".EXE" + blinking terminal cursor.
 * Reused by Navbar, LoadingScreen and Footer.
 */
export default function BrandMark({ className = '', cursor = true }) {
  const [name, ext] = siteConfig.brand.split('.')

  return (
    <span className={`font-mono font-bold tracking-wider ${className}`}>
      {name}
      <span className="text-gradient">.{ext}</span>
      {cursor && (
        <span className="ml-0.5 inline-block animate-blink text-accent" aria-hidden="true">
          _
        </span>
      )}
    </span>
  )
}

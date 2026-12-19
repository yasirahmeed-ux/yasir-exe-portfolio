import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { copyText } from '@/lib/clipboard'

const RESET_MS = 2000

const variants = {
  /** text + icon, bordered (contact panel, status messages) */
  pill: 'inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 font-mono text-xs text-fg hover:border-accent/50 hover:text-accent',
  /** round icon button matching the footer social icons */
  icon: 'glass flex size-10 items-center justify-center rounded-full text-fg-muted hover:text-accent hover:glow-accent',
  /** tiny icon button for dense rows (assistant links) */
  mini: 'flex size-7 shrink-0 items-center justify-center rounded-md border border-line text-fg-muted hover:border-accent/50 hover:text-accent',
}

/**
 * One-click copy with visible + screen-reader feedback ("Copied!" via an
 * aria-live region). Useful for the email address: a `mailto:` link does
 * nothing on devices with no default mail app (common on Windows).
 *
 * Props: text (what to copy), label ("Copy email"), variant (pill | icon | mini)
 */
export default function CopyButton({ text, label = 'Copy', variant = 'pill', className = '' }) {
  const [state, setState] = useState('idle') // idle | copied | failed
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onClick = async () => {
    const ok = await copyText(text)
    setState(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), RESET_MS)
  }

  const feedback = state === 'copied' ? 'Copied!' : state === 'failed' ? 'Copy failed — select it manually' : ''
  const Icon = state === 'copied' ? Check : Copy
  const showText = variant === 'pill'

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-label={showText ? undefined : `${label}: ${text}`}
        title={showText ? undefined : label}
        className={`transition-all duration-300 ${variants[variant]} ${state === 'copied' ? 'text-accent' : ''} ${className}`}
      >
        <Icon size={variant === 'mini' ? 13 : 16} aria-hidden="true" />
        {showText && <span>{state === 'copied' ? 'Copied!' : label}</span>}
      </button>
      <span className="sr-only" aria-live="polite">
        {feedback}
      </span>
    </>
  )
}

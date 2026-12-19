import { useCopyFeedback } from '@/hooks/useCopyFeedback'

/**
 * A `mailto:` link that ALWAYS does something on click:
 *  1. the browser still follows the mailto: (opens the mail app, if any)
 *  2. the address is copied to the clipboard at the same time, with a
 *     "Copied!" state — so on Windows machines with no default mail app
 *     (where mailto silently does nothing) the visitor can just paste it.
 *
 * Never adds target/rel: mailto must open in the same tab.
 *
 * Props:
 *  - href:     'mailto:…' (the address is derived from it)
 *  - children: node, or (copied: boolean) => node to swap content on copy
 *  - badge:    show a floating "Copied!" tooltip (for icon-only links)
 */
export default function MailtoLink({ href, children, badge = false, className = '', ...rest }) {
  const { status, copy } = useCopyFeedback()
  const address = href.replace(/^mailto:/, '').split('?')[0]
  const copied = status === 'copied'

  return (
    <a
      href={href}
      onClick={() => copy(address)} // no preventDefault → mailto still opens
      className={`relative ${className}`}
      {...rest}
    >
      {typeof children === 'function' ? children(copied) : children}

      {badge && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md border border-accent/40 bg-surface px-2 py-1 font-mono text-[10px] whitespace-nowrap text-accent shadow-glow-accent transition-all duration-200 ${
            copied ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
          }`}
        >
          Copied!
        </span>
      )}

      {/* screen-reader announcement */}
      <span className="sr-only" aria-live="polite">
        {copied ? `Email address ${address} copied to clipboard` : ''}
      </span>
    </a>
  )
}

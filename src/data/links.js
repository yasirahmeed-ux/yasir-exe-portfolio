/**
 * A URL counts as "not supplied yet" when it's empty or the '#' placeholder.
 * Components use this to render a disabled "coming soon" state instead of
 * a link that goes nowhere.
 */
export const isPlaceholderUrl = (href) => !href || href === '#'

/** External links open in a new tab; in-page links don't. */
export const isExternalUrl = (href) => /^https?:\/\//.test(href ?? '')

/**
 * Gmail web compose window pre-addressed to `to`. Used instead of mailto:,
 * which silently does nothing on devices without a default mail app.
 */
export const gmailComposeUrl = (to) => `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`

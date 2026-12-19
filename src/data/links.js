/**
 * A URL counts as "not supplied yet" when it's empty or the '#' placeholder.
 * Components use this to render a disabled "coming soon" state instead of
 * a link that goes nowhere.
 */
export const isPlaceholderUrl = (href) => !href || href === '#'

/** External links open in a new tab; mailto/in-page links don't. */
export const isExternalUrl = (href) => /^https?:\/\//.test(href ?? '')

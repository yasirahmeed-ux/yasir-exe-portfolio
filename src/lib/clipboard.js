/**
 * Copies text to the clipboard. Uses the async Clipboard API when it's
 * available (secure contexts), and falls back to a hidden <textarea> +
 * execCommand('copy') for older browsers or when the API is blocked.
 * Resolves to true on success, false if both methods fail.
 */
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy method
  }

  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

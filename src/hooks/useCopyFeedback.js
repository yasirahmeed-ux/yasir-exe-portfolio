import { useCallback, useEffect, useRef, useState } from 'react'
import { copyText } from '@/lib/clipboard'

/**
 * Copy-to-clipboard with a temporary status for UI feedback.
 * Returns { status: 'idle' | 'copied' | 'failed', copy(text) }.
 */
export function useCopyFeedback(resetMs = 2000) {
  const [status, setStatus] = useState('idle')
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text) => {
      const ok = await copyText(text)
      setStatus(ok ? 'copied' : 'failed')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setStatus('idle'), resetMs)
      return ok
    },
    [resetMs],
  )

  return { status, copy }
}

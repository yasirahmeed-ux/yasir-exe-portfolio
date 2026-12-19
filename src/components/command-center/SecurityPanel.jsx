import { useEffect, useRef, useState } from 'react'
import { Check, Info, ShieldCheck } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { securityChecks, thirdPartyNote } from '@/data/commandCenterData'

/** Live checks run against the actual page when the audit runs. */
function runLiveCheck(kind, telemetry) {
  switch (kind) {
    case 'safe-links': {
      const blank = [...document.querySelectorAll('a[target="_blank"]')]
      const unsafe = blank.filter((a) => !/noopener/.test(a.rel)).length
      return {
        pass: unsafe === 0,
        note: unsafe ? `${unsafe} unsafe link(s) found` : `${blank.length} new-tab link(s) checked`,
      }
    }
    case 'webgl':
      return { pass: true, note: telemetry.webgl ? 'WebGL active — 3D online' : 'WebGL unavailable — fallbacks active' }
    case 'motion':
      return { pass: true, note: telemetry.reducedMotion ? 'Reduced motion: honoured' : 'Full motion (no preference set)' }
    default:
      return { pass: true, note: null }
  }
}

const STEP_MS = 280

/**
 * Security & resilience layer: an honest checklist about how this site is
 * built. "Run audit" walks through it step by step (a UI demo) and re-runs
 * the live checks against the current page.
 */
export default function SecurityPanel({ telemetry }) {
  const [results, setResults] = useState({}) // id → { pass, note }
  const [cursor, setCursor] = useState(-1) // index currently being checked; -1 idle
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const runAudit = () => {
    clearTimeout(timer.current)
    setResults({})
    const step = (i) => {
      if (i >= securityChecks.length) {
        setCursor(-1)
        return
      }
      setCursor(i)
      const check = securityChecks[i]
      timer.current = setTimeout(() => {
        setResults((r) => ({ ...r, [check.id]: runLiveCheck(check.live, telemetry) }))
        step(i + 1)
      }, telemetry.reducedMotion ? 0 : STEP_MS)
    }
    step(0)
  }

  const running = cursor !== -1
  const done = !running && Object.keys(results).length === securityChecks.length
  const passed = Object.values(results).filter((r) => r.pass).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-fg-muted" aria-live="polite">
          <ShieldCheck size={18} className="text-accent" aria-hidden="true" />
          {running
            ? `Auditing ${cursor + 1}/${securityChecks.length}…`
            : done
              ? `${passed}/${securityChecks.length} checks passed`
              : 'Checklist for this website'}
        </p>
        <button
          type="button"
          onClick={runAudit}
          disabled={running}
          className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent transition-colors hover:bg-accent/20 disabled:opacity-50"
        >
          {done ? 'Re-run audit' : 'Run audit'}
        </button>
      </div>

      <ul className="space-y-2">
        {securityChecks.map((check, i) => {
          const result = results[check.id]
          const tone = result ? (result.pass ? 'online' : 'standby') : i === cursor ? 'pending' : null
          return (
            <li key={check.id} className="rounded-xl border border-line bg-bg/40 px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <Check
                    size={16}
                    aria-hidden="true"
                    className={`mt-0.5 shrink-0 transition-colors ${result?.pass ? 'text-accent' : 'text-fg-muted/40'}`}
                  />
                  <div>
                    <p className="text-sm font-medium text-fg">{check.title}</p>
                    <p className="mt-0.5 text-xs text-fg-muted">{check.detail}</p>
                    {result?.note && <p className="mt-1 font-mono text-[11px] text-accent/90">↳ {result.note}</p>}
                  </div>
                </div>
                {tone && (
                  <StatusBadge tone={tone}>{result ? (result.pass ? 'Pass' : 'Review') : 'Checking'}</StatusBadge>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <p className="flex items-center gap-2 text-xs text-fg-muted">
        <Info size={14} aria-hidden="true" />
        {thirdPartyNote}
      </p>
    </div>
  )
}

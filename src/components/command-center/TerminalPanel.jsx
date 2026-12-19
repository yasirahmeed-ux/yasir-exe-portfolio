import { useEffect, useRef, useState } from 'react'
import { useNavigation } from '@/hooks/useNavigation'
import { profile, projects } from '@/data/portfolioData'
import { sectionIds } from '@/data/siteConfig'
import { systemModules } from '@/data/commandCenterData'
import { resolveModuleStatus } from './moduleStatus'

const MAX_LINES = 80
const HEARTBEAT_MS = 6000

const kindStyle = {
  sys: 'text-primary',
  demo: 'text-fg-muted/70',
  cmd: 'text-fg',
  out: 'text-accent',
  err: 'text-amber-200',
}

let lineId = 0
const line = (kind, text) => ({ id: ++lineId, kind, text })
const stamp = () => new Date().toTimeString().slice(0, 8)

/**
 * Event log + tiny command line. Log entries come from the REAL session
 * (boot telemetry, section changes as you navigate); the periodic
 * heartbeat is labelled [demo]. Type `help` for commands.
 */
export default function TerminalPanel({ telemetry, active }) {
  const { activeId } = useNavigation()
  const [lines, setLines] = useState([])
  const [input, setInput] = useState('')
  const booted = useRef(false)
  const scroller = useRef(null)
  const telemetryRef = useRef(telemetry)

  const push = (...entries) => setLines((l) => [...l, ...entries].slice(-MAX_LINES))

  // keep latest telemetry for intervals without re-subscribing
  useEffect(() => {
    telemetryRef.current = telemetry
  }, [telemetry])

  // Boot sequence (first time the terminal is shown)
  useEffect(() => {
    if (!active || booted.current) return
    booted.current = true
    const t = telemetryRef.current
    push(
      line('sys', `[${stamp()}] YASIR.EXE command center · interactive demo`),
      line('sys', `[${stamp()}] graphics: ${t.webgl ? 'webgl ready' : 'webgl unavailable → css fallbacks'}`),
      line('sys', `[${stamp()}] viewport ${t.viewport.w}×${t.viewport.h} @ ${t.dpr}x · motion ${t.reducedMotion ? 'reduced' : 'full'}`),
      line('sys', `[${stamp()}] page load ${t.loadTime ?? 'n/a'} ms`),
      line('demo', 'type "help" for commands'),
    )
  }, [active])

  // Real navigation events
  useEffect(() => {
    if (!booted.current) return
    push(line('sys', `[${stamp()}] nav → sector "${activeId}"`))
  }, [activeId])

  // Heartbeat (clearly labelled demo; uses real fps), paused off-screen / reduced motion
  useEffect(() => {
    if (!active || telemetry.reducedMotion) return
    const id = setInterval(() => {
      const t = telemetryRef.current
      push(line('demo', `[${stamp()}] [demo] heartbeat · ${t.fps ?? '–'} fps · all modules nominal`))
    }, HEARTBEAT_MS)
    return () => clearInterval(id)
  }, [active, telemetry.reducedMotion])

  // Auto-scroll to newest line
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    const t = telemetryRef.current
    const out = [line('cmd', `> ${cmd}`)]

    switch (cmd) {
      case 'help':
        out.push(line('out', 'help · status · modules · scan · whoami · projects · clear'))
        break
      case 'status':
        out.push(line('out', `fps ${t.fps ?? '–'} · dpr ${t.dpr} · ${t.webgl ? 'webgl' : 'no webgl'} · threads ${t.cores ?? 'n/a'}`))
        break
      case 'modules':
        systemModules.forEach((m) => out.push(line('out', `${m.label.padEnd(28, '.')} ${resolveModuleStatus(m, t).text}`)))
        break
      case 'scan':
        sectionIds.forEach((id) =>
          out.push(line(document.getElementById(id) ? 'out' : 'err', `#${id.padEnd(16, '.')} ${document.getElementById(id) ? 'ok' : 'missing'}`)),
        )
        out.push(line('demo', `scan complete · ${sectionIds.length} sectors checked in the live page`))
        break
      case 'whoami':
        out.push(line('out', `${profile.name} — ${profile.role}`))
        break
      case 'projects':
        projects.forEach((p) => out.push(line('out', `${p.title} (${p.context})`)))
        break
      case 'clear':
        setLines([])
        return
      default:
        out.push(line('err', `command not found: ${cmd} — type "help"`))
    }
    push(...out)
  }

  const submit = (e) => {
    e.preventDefault()
    run(input)
    setInput('')
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg/80 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-line px-3 py-2 text-[10px] tracking-wider text-fg-muted uppercase">
        <span>event log · session</span>
        <span className="text-amber-200/80">demo telemetry</span>
      </div>

      <div ref={scroller} className="h-64 overflow-y-auto px-3 py-2 leading-relaxed" role="log" aria-live="polite">
        {lines.map((l) => (
          <p key={l.id} className={`break-words whitespace-pre-wrap ${kindStyle[l.kind]}`}>
            {l.text}
          </p>
        ))}
      </div>

      {/* focus-within ring: the bare input has no border, so the whole prompt row shows focus */}
      <form
        onSubmit={submit}
        className="flex items-center gap-2 border-t border-line px-3 py-2 transition-colors focus-within:bg-accent/5 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-accent/60"
      >
        <span className="text-accent" aria-hidden="true">
          &gt;
        </span>
        <label htmlFor="cc-terminal-input" className="sr-only">
          Terminal command
        </label>
        <input
          id="cc-terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type help"
          autoComplete="off"
          spellCheck="false"
          className="flex-1 bg-transparent text-fg outline-none placeholder:text-fg-muted/50"
        />
      </form>
    </div>
  )
}

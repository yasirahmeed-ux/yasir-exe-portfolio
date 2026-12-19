import RadarScope from './RadarScope'
import StatusBadge from './StatusBadge'
import { resolveModuleStatus } from './moduleStatus'
import { systemModules } from '@/data/commandCenterData'

/**
 * Diagnostics layer: radar + portfolio module statuses + live session
 * telemetry read from the visitor's browser.
 */
export default function DiagnosticsPanel({ telemetry }) {
  const modules = systemModules.map((m) => ({ ...m, status: resolveModuleStatus(m, telemetry) }))
  const t = telemetry

  const metrics = [
    { label: 'Frame rate', value: t.fps ? `${t.fps} fps` : 'sampling…' },
    { label: 'Pixel ratio', value: `${t.dpr}×` },
    { label: 'Viewport', value: `${t.viewport.w} × ${t.viewport.h}` },
    { label: 'CPU threads', value: t.cores ?? 'n/a' },
    { label: 'Graphics', value: t.webgl ? 'WebGL ready' : 'No WebGL' },
    { label: 'Motion', value: t.reducedMotion ? 'Reduced' : 'Full' },
    { label: 'Page load', value: t.loadTime ? `${t.loadTime} ms` : 'n/a' },
    { label: 'Network', value: t.connection ? t.connection.toUpperCase() : 'n/a' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <RadarScope statuses={modules.map((m) => m.status.online)} />

        <ul className="w-full flex-1 space-y-2" aria-label="Portfolio modules">
          {modules.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg/40 px-3 py-2"
            >
              <span className="truncate text-sm text-fg">{m.label}</span>
              <StatusBadge tone={m.status.tone}>{m.status.text}</StatusBadge>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="font-mono text-[10px] tracking-[0.3em] text-fg-muted uppercase">
          Live session telemetry · your browser
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {metrics.map(({ label, value }) => (
            <div key={label} className="rounded-xl border border-line bg-bg/40 px-3 py-2">
              <dt className="font-mono text-[10px] tracking-wider text-fg-muted uppercase">{label}</dt>
              <dd className="mt-1 font-mono text-sm text-accent tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

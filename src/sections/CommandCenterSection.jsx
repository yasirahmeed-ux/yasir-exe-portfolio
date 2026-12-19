import { lazy, Suspense, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Activity, BrainCircuit, ShieldCheck, SquareTerminal } from 'lucide-react'
import Section from '@/components/Section'
import SectionHeading from '@/components/SectionHeading'
import Reveal from '@/components/Reveal'
import DiagnosticsPanel from '@/components/command-center/DiagnosticsPanel'
import SecurityPanel from '@/components/command-center/SecurityPanel'
import TerminalPanel from '@/components/command-center/TerminalPanel'
import { useSessionTelemetry } from '@/hooks/useSessionTelemetry'
import WebGLErrorBoundary from '@/three/WebGLErrorBoundary'
import NeuralFallback from '@/three/NeuralFallback'

// Lazy: shares the three.js chunk; mounts only when the section nears the viewport.
const NeuralCanvas = lazy(() => import('@/three/NeuralCanvas'))

const TABS = [
  { id: 'diagnostics', label: 'Diagnostics', icon: Activity },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'terminal', label: 'Terminal', icon: SquareTerminal },
]

/**
 * #command-center — the "Systems" HUD.
 *  - left:  AI Core — procedural neural network (lazy R3F, SVG fallback)
 *  - right: tabbed layers: Diagnostics / Security / Terminal
 *
 * Honesty contract: this is an interactive demo. Telemetry is read from the
 * visitor's own browser session, module states from the site's real
 * config, and the security checklist describes how this site is built.
 * Nothing here monitors or claims to monitor real-world systems.
 */
export default function CommandCenterSection() {
  const sectionRef = useRef(null)
  const near = useInView(sectionRef, { once: true, margin: '400px' })
  const onScreen = useInView(sectionRef, { margin: '0px' })
  const [tab, setTab] = useState('diagnostics')
  const telemetry = useSessionTelemetry(onScreen)

  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern)
  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab)
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = TABS[(i + delta + TABS.length) % TABS.length]
    setTab(next.id)
    document.getElementById(`cc-tab-${next.id}`)?.focus()
  }

  return (
    <Section id="command-center" labelledBy="command-center-title">
      <div ref={sectionRef}>
        <SectionHeading
          id="command-center-title"
          eyebrow="// Command Center"
          title="Systems"
          highlight="Command Center"
          intro="Inspect the layers that run this portfolio: its AI core, module diagnostics, security checklist and live event log."
        />

        <Reveal className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/5 px-4 py-1.5 font-mono text-[11px] text-amber-100/90">
          <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
          Interactive demo · telemetry comes from your own browser session · no real systems are monitored
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* ---------- AI Core ---------- */}
          <Reveal className="glass flex flex-col overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-fg uppercase">
                <BrainCircuit size={16} className="text-accent" aria-hidden="true" />
                AI Core
              </p>
              <span className="hidden font-mono text-[10px] tracking-wider text-fg-muted uppercase sm:inline">
                Neural network · visualization
              </span>
            </div>

            <div className="relative min-h-72 flex-1" aria-hidden="true">
              {near ? (
                <WebGLErrorBoundary fallback={<NeuralFallback />}>
                  <Suspense fallback={<NeuralFallback />}>
                    <NeuralCanvas />
                  </Suspense>
                </WebGLErrorBoundary>
              ) : (
                <NeuralFallback />
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[10px] tracking-[0.25em] text-fg-muted uppercase">
              <span>Input</span>
              <span className="text-primary">→ hidden layers →</span>
              <span>Output</span>
            </div>
          </Reveal>

          {/* ---------- Layers ---------- */}
          <Reveal delay={0.1} className="glass rounded-3xl p-5 sm:p-6">
            <div
              role="tablist"
              aria-label="System layers"
              className="flex gap-1 rounded-xl border border-line bg-bg/50 p-1"
            >
              {TABS.map(({ id, label, icon: TabIcon }) => {
                const selected = tab === id
                return (
                  <button
                    key={id}
                    id={`cc-tab-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`cc-panel-${id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setTab(id)}
                    onKeyDown={onTabKey}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-all duration-300 ${
                      selected ? 'bg-primary/20 text-fg shadow-glow-primary' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    <TabIcon size={14} aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                    <span className="sm:hidden">{label.slice(0, 4)}</span>
                  </button>
                )
              })}
            </div>

            {/* Panels stay mounted (hidden) so the terminal keeps its log between tabs */}
            {TABS.map(({ id }) => (
              <div
                key={id}
                id={`cc-panel-${id}`}
                role="tabpanel"
                aria-labelledby={`cc-tab-${id}`}
                hidden={tab !== id}
                className="mt-5"
              >
                {id === 'diagnostics' && <DiagnosticsPanel telemetry={telemetry} />}
                {id === 'security' && <SecurityPanel telemetry={telemetry} />}
                {id === 'terminal' && <TerminalPanel telemetry={telemetry} active={onScreen && tab === 'terminal'} />}
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

const tones = {
  online: 'border-accent/30 bg-accent/10 text-accent',
  standby: 'border-amber-300/30 bg-amber-300/10 text-amber-200',
  fallback: 'border-primary/30 bg-primary/10 text-primary',
  pending: 'border-line bg-surface/60 text-fg-muted',
}

/** Small status pill with a dot. `tone`: online | standby | fallback | pending */
export default function StatusBadge({ tone = 'online', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider uppercase ${tones[tone]}`}
    >
      <span
        className={`size-1.5 rounded-full bg-current ${tone === 'online' ? 'animate-pulse' : ''}`}
        aria-hidden="true"
      />
      {children}
    </span>
  )
}

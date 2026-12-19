/** Small mono chip for tech tags and skills. */
export default function Tag({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-line bg-surface/60 px-3 py-1 font-mono text-xs text-fg-muted ${className}`}
    >
      {children}
    </span>
  )
}

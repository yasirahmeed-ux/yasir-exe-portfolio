import Reveal from '@/components/Reveal'

/**
 * Section title block: mono eyebrow ("02 // About"), heading with an
 * optional gradient highlight, and a short intro line.
 */
export default function SectionHeading({ id, eyebrow, title, highlight, intro, className = '' }) {
  return (
    <Reveal as="header" className={`max-w-2xl ${className}`}>
      <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl font-semibold sm:text-4xl">
        {title} {highlight && <span className="text-gradient">{highlight}</span>}
      </h2>
      {intro && <p className="mt-4 text-fg-muted">{intro}</p>}
    </Reveal>
  )
}

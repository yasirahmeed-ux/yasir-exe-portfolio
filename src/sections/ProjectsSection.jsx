import { useCallback, useState } from 'react'
import { ArrowUpRight, Check, ExternalLink } from 'lucide-react'
import Section from '@/components/Section'
import SectionHeading from '@/components/SectionHeading'
import Reveal from '@/components/Reveal'
import Modal from '@/components/Modal'
import Tag from '@/components/Tag'
import Icon from '@/components/icons/Icon'
import SocialIcon from '@/components/icons/SocialIcon'
import { projects } from '@/data/portfolioData'
import { isPlaceholderUrl } from '@/data/links'

/**
 * #projects — real project cards; "View details" opens an accessible modal
 * with the full description, highlights, tech and links.
 */
export default function ProjectsSection() {
  const [openId, setOpenId] = useState(null)
  const close = useCallback(() => setOpenId(null), [])
  const selected = projects.find((p) => p.id === openId)

  return (
    <Section id="projects" labelledBy="projects-title">
      <SectionHeading
        id="projects-title"
        eyebrow="04 // Projects"
        title="Selected"
        highlight="Work"
        intro="Interactive 3D builds from hackathons and personal work."
      />

      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal as="li" key={project.id} delay={i * 0.1} className="flex">
            <ProjectCard project={project} onOpen={() => setOpenId(project.id)} />
          </Reveal>
        ))}
      </ul>

      <Modal open={Boolean(selected)} onClose={close} labelledBy="project-dialog-title">
        {selected && <ProjectDetails project={selected} />}
      </Modal>
    </Section>
  )
}

/** Glass card: procedural visual header + summary + tags + details button. */
function ProjectCard({ project, onOpen }) {
  return (
    <article className="glass group flex w-full flex-col overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-primary">
      <ProjectVisual icon={project.icon} />

      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] tracking-[0.2em] text-primary uppercase">{project.context}</p>
        <h3 className="mt-2 text-xl font-semibold">{project.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-fg-muted">{project.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.tags.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          className="mt-6 inline-flex items-center gap-2 self-start rounded-lg font-mono text-sm text-accent transition-colors hover:text-fg"
        >
          View details
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  )
}

/**
 * Procedural header art (no screenshots supplied yet): grid, orbit rings
 * and the project's icon. Swap for a real screenshot later if desired.
 */
function ProjectVisual({ icon }) {
  return (
    <div className="relative h-40 overflow-hidden border-b border-line bg-linear-to-br from-surface to-bg" aria-hidden="true">
      <div className="bg-grid absolute inset-0" />
      <div className="absolute top-1/2 left-1/2 size-48 -translate-1/2 rounded-full border border-primary/15 transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute top-1/2 left-1/2 size-28 -translate-1/2 rounded-full border border-accent/20 transition-transform duration-700 group-hover:scale-125" />
      <div className="absolute top-1/2 left-1/2 size-24 -translate-1/2 rounded-full bg-primary/20 blur-2xl" />
      <div className="absolute top-1/2 left-1/2 flex size-14 -translate-1/2 items-center justify-center rounded-2xl border border-accent/30 bg-bg/70 text-accent shadow-glow-accent">
        <Icon name={icon} size={26} />
      </div>
    </div>
  )
}

/** Modal body. Links not supplied yet render as disabled "coming soon". */
function ProjectDetails({ project }) {
  const links = [
    { key: 'live', label: 'Live demo', href: project.links.live, icon: <ExternalLink size={16} aria-hidden="true" /> },
    { key: 'repo', label: 'Source code', href: project.links.repo, icon: <SocialIcon name="github" size={16} /> },
  ]

  return (
    <div>
      <div className="flex items-center gap-4 pr-10">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-accent/30 bg-bg/70 text-accent">
          <Icon name={project.icon} size={24} />
        </div>
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-primary uppercase">{project.context}</p>
          <h3 id="project-dialog-title" className="mt-1 text-2xl font-semibold">
            {project.title}
          </h3>
        </div>
      </div>

      <p className="mt-6 leading-relaxed text-fg-muted">{project.description}</p>

      <h4 className="mt-8 font-mono text-xs tracking-[0.25em] text-fg-muted uppercase">Highlights</h4>
      <ul className="mt-4 space-y-3">
        {project.highlights.map((point) => (
          <li key={point} className="flex gap-3 text-sm text-fg">
            <Check size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>

      <h4 className="mt-8 font-mono text-xs tracking-[0.25em] text-fg-muted uppercase">Built with</h4>
      <ul className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag}>
            <Tag>{tag}</Tag>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
        {links.map(({ key, label, href, icon }) =>
          isPlaceholderUrl(href) ? (
            <span
              key={key}
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm text-fg-muted opacity-60"
            >
              {icon}
              {label}
              <span className="font-mono text-[10px] uppercase">· coming soon</span>
            </span>
          ) : (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-primary-strong to-primary px-4 py-2.5 text-sm font-medium text-fg transition-shadow hover:glow-primary"
            >
              {icon}
              {label}
            </a>
          ),
        )}
      </div>
    </div>
  )
}

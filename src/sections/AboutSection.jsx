import { Sparkles } from 'lucide-react'
import Section from '@/components/Section'
import SectionHeading from '@/components/SectionHeading'
import Reveal from '@/components/Reveal'
import Tag from '@/components/Tag'
import Icon from '@/components/icons/Icon'
import { education, profile } from '@/data/portfolioData'

/**
 * #about — who Yasir is (profile card) + education timeline.
 * All content comes from src/data/portfolioData.js.
 */
export default function AboutSection() {
  return (
    <Section id="about" labelledBy="about-title">
      <SectionHeading id="about-title" eyebrow="02 // About" title="Hello, I'm" highlight={profile.name} />

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        {/* ---------- Profile card ---------- */}
        <Reveal className="glass relative overflow-hidden rounded-3xl p-7 sm:p-8">
          <div
            className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary/15 blur-3xl"
            aria-hidden="true"
          />
          <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">{profile.role}</p>
          <p className="mt-5 text-lg leading-relaxed text-fg">{profile.summary}</p>
          <p className="mt-4 leading-relaxed text-fg-muted">{profile.mission}</p>

          <div className="mt-8 border-t border-line pt-6">
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.25em] text-fg-muted uppercase">
              <Sparkles size={14} className="text-accent" aria-hidden="true" />
              Focus areas
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {profile.focusAreas.map((area) => (
                <li key={area}>
                  <Tag className="border-accent/25 text-fg">{area}</Tag>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* ---------- Education timeline ---------- */}
        <div>
          <Reveal as="h3" className="font-mono text-xs tracking-[0.3em] text-fg-muted uppercase">
            Education
          </Reveal>

          <ol className="relative mt-6 space-y-5 border-l border-line pl-8">
            {education.map((item, i) => (
              <Reveal as="li" key={item.id} delay={i * 0.1} className="relative">
                {/* timeline node */}
                <span
                  className={`absolute top-6 -left-[2.3rem] size-3 rounded-full border-2 border-bg ${
                    item.current ? 'bg-accent shadow-glow-accent' : 'bg-primary'
                  }`}
                  aria-hidden="true"
                />

                <article className="glass rounded-2xl p-5 transition-colors duration-300 hover:border-primary/40">
                  <div className="flex items-start gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon name={item.icon} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-fg">{item.degree}</h4>
                      <p className="mt-1 text-sm text-fg-muted">{item.institution}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 pl-14">
                    {item.current && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs text-accent">
                        <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
                        {item.status}
                      </span>
                    )}
                    {item.score && (
                      <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-fg-muted">
                        Marks{' '}
                        <span className="text-fg">
                          {item.score.obtained} / {item.score.total}
                        </span>
                      </span>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}

import Section from '@/components/Section'
import SectionHeading from '@/components/SectionHeading'
import Reveal from '@/components/Reveal'
import Tag from '@/components/Tag'
import Icon from '@/components/icons/Icon'
import { skillGroups } from '@/data/portfolioData'

/**
 * #skills — tools grouped by category. Deliberately no percentage bars:
 * self-rated numbers say little, the grouping says what I actually use.
 */
export default function SkillsSection() {
  return (
    <Section id="skills" labelledBy="skills-title">
      <SectionHeading
        id="skills-title"
        eyebrow="03 // Skills"
        title="My"
        highlight="Toolkit"
        intro="The tools I use to design, animate and ship interactive web experiences."
      />

      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => (
          <Reveal
            as="li"
            key={group.id}
            delay={i * 0.1}
            className="glass group relative overflow-hidden rounded-3xl p-7 transition-colors duration-300 hover:border-primary/40"
          >
            {/* hover sheen */}
            <div
              className="pointer-events-none absolute inset-x-0 -top-px h-px bg-linear-to-r from-transparent via-accent/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              aria-hidden="true"
            />

            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-primary/20 to-accent/10 text-accent">
                <Icon name={group.icon} size={22} />
              </div>
              <h3 className="text-lg font-semibold">{group.title}</h3>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
              {group.skills.map((skill) => (
                <li key={skill}>
                  <Tag className="transition-colors duration-300 hover:border-accent/40 hover:text-fg">{skill}</Tag>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}

import { education, profile, projects, skillGroups } from '@/data/portfolioData'
import { siteConfig, socialLinks } from '@/data/siteConfig'
import { gmailComposeUrl, isPlaceholderUrl } from '@/data/links'

/**
 * Local, rule-based Portfolio Assistant.
 *
 * Grounding rule: every answer is assembled ONLY from portfolioData.js and
 * siteConfig.js. If the data doesn't contain an answer, the assistant says
 * so and lists what it can help with — it never guesses.
 *
 * Pipeline: normalize → detect entities (project, education entry, skill)
 * → score keyword intents → build a structured reply:
 *   { text, bullets?: string[], links?: [{ label, href, detail }],
 *     footnote?: string, actions?: [{ label, sectionId }] }
 */

// ------------------------------------------------------------ utilities
const normalize = (s) =>
  ` ${s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9.+#/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `

/** Whole-word / phrase match on normalized text. */
const has = (text, term) => text.includes(` ${term} `) || text.includes(` ${term}s `)
const hasAny = (text, terms) => terms.some((t) => has(text, t))

const allSkills = skillGroups.flatMap((g) => g.skills.map((skill) => ({ skill, group: g.title })))

/** Extra spellings people type for listed skills (all map to real entries). */
const skillAliases = {
  'Three.js': ['three.js', 'threejs', 'three js'],
  'React Three Fiber': ['react three fiber', 'r3f', 'fiber'],
  'react-globe.gl': ['react-globe.gl', 'react globe', 'globe.gl', 'react-globe'],
  '3D Design & Animation': ['3d design', '3d animation', 'animation'],
  GSAP: ['gsap', 'greensock'],
  'Framer Motion': ['framer motion', 'framer'],
  React: ['react', 'reactjs', 'react.js'],
  'Next.js': ['next.js', 'nextjs', 'next js'],
  Vite: ['vite'],
  'Tailwind CSS': ['tailwind css', 'tailwind', 'tailwindcss'],
  'JavaScript / JSX': ['javascript', 'js', 'jsx'],
  Supabase: ['supabase'],
  'Git & GitHub': ['git', 'github'],
  'AI-Assisted Workflows': ['ai-assisted', 'ai assisted', 'ai workflows', 'ai workflow'],
}

const projectAliases = {
  boli: ['boli'],
  orbitwork: ['orbitwork', 'orbit work', 'orbit'],
  'yasir-exe': ['yasir.exe', 'yasir exe', 'this site', 'this website', 'this portfolio', 'digital universe'],
}

const educationAliases = {
  bscs: ['uet', 'university', 'semester', 'bs', 'bscs', 'degree', 'computer science'],
  fsc: ['fsc', 'intermediate', 'hadaf', 'pre-engineering', 'pre engineering', 'college'],
  matric: ['matric', 'matriculation', 'al falah', 'school'],
}

const go = (label, sectionId) => ({ label, sectionId })

// ------------------------------------------------------------ answers
function answerProject(p) {
  const live = !isPlaceholderUrl(p.links.live)
  const repo = !isPlaceholderUrl(p.links.repo)
  return {
    text: `${p.title} — ${p.context}. ${p.description}`,
    bullets: [...p.highlights, `Built with: ${p.tags.join(', ')}`],
    footnote:
      live || repo
        ? `Links: ${[live && 'live demo', repo && 'source code'].filter(Boolean).join(' and ')} available in the project details.`
        : 'Live demo and source links are coming soon.',
    actions: [go('Open Projects', 'projects')],
  }
}

function answerEducationEntry(e) {
  const result = e.score ? `Marks: ${e.score.obtained} / ${e.score.total}.` : e.status ? `${e.status}.` : ''
  return {
    text: `${e.degree} — ${e.institution}. ${result}`.trim(),
    actions: [go('See education', 'about')],
  }
}

function answerEducation() {
  return {
    text: `${profile.name}'s education:`,
    bullets: education.map(
      (e) => `${e.degree} — ${e.institution}${e.score ? ` (${e.score.obtained}/${e.score.total})` : e.status ? ` (${e.status})` : ''}`,
    ),
    actions: [go('See education', 'about')],
  }
}

function answerSkills(groupFilter) {
  const groups = groupFilter ? skillGroups.filter((g) => g.id === groupFilter) : skillGroups
  return {
    text: groupFilter ? `${groups[0].title} skills:` : `${profile.name}'s toolkit, by category:`,
    bullets: groups.map((g) => `${g.title}: ${g.skills.join(', ')}`),
    actions: [go('View skills', 'skills')],
  }
}

function answerSpecificSkills(found) {
  return {
    text:
      found.length === 1
        ? `Yes — ${found[0].skill} is in ${profile.name}'s toolkit, under ${found[0].group}.`
        : `Yes — all of these are in ${profile.name}'s toolkit:`,
    bullets: found.length > 1 ? found.map((f) => `${f.skill} (${f.group})`) : undefined,
    actions: [go('View skills', 'skills')],
  }
}

function answerProjects() {
  return {
    text: `${profile.name} has ${projects.length} projects in the portfolio:`,
    bullets: projects.map((p) => `${p.title} — ${p.summary}`),
    footnote: 'Ask about any of them by name for details.',
    actions: [go('Open Projects', 'projects')],
  }
}

function answerContact() {
  // Clickable links from siteConfig (placeholders skipped, email listed once)
  const links = socialLinks
    .filter((l) => !isPlaceholderUrl(l.href))
    .map((l) => ({
      label: l.label,
      href: l.href,
      email: l.email,
      detail: l.email ?? l.href.replace(/^https?:\/\/(www\.)?/, ''),
    }))
  const hasEmailLink = links.some((l) => l.email)
  if (siteConfig.contactEmail && !hasEmailLink) {
    const email = siteConfig.contactEmail
    links.unshift({ label: 'Email', href: gmailComposeUrl(email), email, detail: email })
  }
  return {
    text: `${profile.name} is open to client projects (3D & interactive web) and hackathon teams. Use the inquiry form in the Contact section, or reach out directly:`,
    links: links.length ? links : undefined,
    footnote: links.length ? undefined : 'Direct email and social links are coming soon.',
    actions: [go('Go to Contact', 'contact')],
  }
}

function answerAbout() {
  return {
    text: `${profile.summary} ${profile.mission}`,
    bullets: [`Focus areas: ${profile.focusAreas.join(', ')}`],
    actions: [go('About Yasir', 'about')],
  }
}

export const HELP = {
  text: `I'm a local assistant: I answer from this portfolio's own data — no external AI, no guessing. Try asking about:`,
  bullets: ['Education & marks', 'Skills (e.g. "Do you know Three.js?")', 'Projects — Boli, OrbitWork, YASIR.EXE', 'How to get in touch'],
}

const FALLBACK = {
  text: "I don't have that information in this portfolio's data, so I won't guess. I can help with:",
  bullets: HELP.bullets,
}

// ------------------------------------------------------------ intents
const intents = [
  { id: 'greeting', terms: ['hi', 'hello', 'hey', 'salam', 'assalam', 'yo', 'greetings'], answer: () => ({ text: `Hi! I'm the YASIR.EXE assistant.`, ...withoutText(HELP) }) },
  { id: 'thanks', terms: ['thanks', 'thank', 'thx', 'great', 'awesome'], answer: () => ({ text: 'Happy to help! Anything else about the portfolio?' }) },
  { id: 'help', terms: ['help', 'what can you do', 'options', 'menu'], answer: () => HELP },
  { id: 'education', terms: ['education', 'study', 'studies', 'studying', 'qualification', 'marks', 'grades', 'academic', 'student'], answer: answerEducation },
  { id: 'skills', terms: ['skill', 'stack', 'tech', 'technology', 'technologies', 'tools', 'toolkit'], answer: () => answerSkills() },
  { id: 'projects', terms: ['project', 'work', 'built', 'build', 'portfolio', 'hackathon', 'made', 'apps'], answer: answerProjects },
  { id: 'contact', terms: ['contact', 'email', 'reach', 'hire', 'available', 'freelance', 'client', 'collaborate', 'social', 'linkedin', 'message', 'touch'], answer: answerContact },
  { id: 'about', terms: ['who', 'about', 'yasir', 'yourself', 'background', 'introduce', 'intro', 'name'], answer: answerAbout },
]

function withoutText({ text: _t, ...rest }) {
  return rest
}

// ------------------------------------------------------------ main entry
export function answerQuestion(question) {
  const text = normalize(question)
  if (!text.trim()) return HELP

  // 1. Specific project
  const projectId = Object.keys(projectAliases).find((id) => hasAny(text, projectAliases[id]))
  if (projectId && !has(text, 'projects')) return answerProject(projects.find((p) => p.id === projectId))

  // 2. Specific education entry (score/status questions)
  const eduId = Object.keys(educationAliases).find((id) => hasAny(text, educationAliases[id]))
  if (eduId && !has(text, 'education')) return answerEducationEntry(education.find((e) => e.id === eduId))

  // 3. Contact channels — checked before skills, because "github" is also
  //    an alias of the "Git & GitHub" skill ("what's your GitHub?" = contact)
  if (
    hasAny(text, ['linkedin', 'email', 'mail', 'gmail', 'contact', 'socials']) ||
    hasAny(text, ['your github', 'github profile', 'github account', 'github link', 'github url'])
  ) {
    return answerContact()
  }

  // 4. Skill category filters
  if (has(text, 'frontend')) return answerSkills('frontend')
  if (has(text, 'backend') || has(text, 'tooling')) return answerSkills('backend')
  if (has(text, 'creative')) return answerSkills('creative')

  // 5. Specific skills mentioned
  const found = allSkills.filter(({ skill }) => hasAny(text, skillAliases[skill] ?? [skill.toLowerCase()]))
  const asksSkills = hasAny(text, ['skill', 'skills', 'stack', 'toolkit'])
  if (found.length && !asksSkills) return answerSpecificSkills(found)

  // 6. "Do you know / use X?" where X isn't in the data → honest "not listed"
  const abilityQuestion = hasAny(text, ['know', 'use', 'familiar', 'experience', 'learn', 'learned'])
  const otherTopic = hasAny(text, ['tools', 'stack', 'tech', 'technologies', 'project', 'contact', 'email', 'education'])
  if (abilityQuestion && !asksSkills && !otherTopic) {
    return {
      text: "That isn't listed in Yasir's skills, so I can't confirm it. Here's what is listed:",
      bullets: skillGroups.map((g) => `${g.title}: ${g.skills.join(', ')}`),
      actions: [go('View skills', 'skills')],
    }
  }

  // 7. Keyword intents — highest score wins
  let best = null
  let bestScore = 0
  for (const intent of intents) {
    const score = intent.terms.filter((t) => has(text, t)).length
    if (score > bestScore) {
      best = intent
      bestScore = score
    }
  }
  if (best) return best.answer()

  return FALLBACK
}

/** Quick-prompt chips shown in the widget. */
export const quickPrompts = [
  { label: 'Education', prompt: 'Tell me about your education' },
  { label: 'Skills', prompt: 'What skills do you have?' },
  { label: 'Projects', prompt: 'What projects have you built?' },
  { label: 'Boli', prompt: 'Tell me about Boli' },
  { label: 'OrbitWork', prompt: 'Tell me about OrbitWork' },
  { label: 'Contact', prompt: 'How can I contact you?' },
]

/**
 * Personal portfolio content — the single source for About, Skills and
 * Projects. Every entry here is real, supplied by Yasir. Do not add
 * placeholder experience, certifications, testimonials or metrics.
 *
 * Icons are lucide-react component names, resolved in the section files.
 */

// --------------------------------------------------------------- profile
export const profile = {
  name: 'Yasir Ahmad',
  role: 'CS Student · 3D & Interactive Web Developer',
  summary:
    'First-semester Computer Science student at UET Peshawar, focused on 3D design, animation and interactive creative web development.',
  mission:
    'I build visually rich, spatial web experiences — for prospective clients and for hackathons.',
  focusAreas: ['3D Design', 'Animation', 'Interactive Web', 'Creative Development'],
}

// ------------------------------------------------------------- education
// Newest first. `score` only where a real result exists.
export const education = [
  {
    id: 'bscs',
    degree: 'BS Computer Science',
    institution: 'University of Engineering & Technology (UET) Peshawar',
    status: 'Currently in 1st Semester',
    current: true,
    icon: 'GraduationCap',
  },
  {
    id: 'fsc',
    degree: 'FSc (Pre-Engineering / Intermediate)',
    institution: 'Hadaf Group of Colleges, Peshawar',
    score: { obtained: 1045, total: 1200 },
    icon: 'BookOpen',
  },
  {
    id: 'matric',
    degree: 'Matriculation',
    institution: 'Al Falah Model School and College',
    score: { obtained: 1015, total: 1100 },
    icon: 'School',
  },
]

// ---------------------------------------------------------------- skills
// Grouped by category — deliberately no percentage bars.
export const skillGroups = [
  {
    id: 'creative',
    title: '3D & Creative Dev',
    icon: 'Boxes',
    skills: ['Three.js', 'React Three Fiber', 'react-globe.gl', '3D Design & Animation', 'GSAP', 'Framer Motion'],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    icon: 'CodeXml',
    skills: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'JavaScript / JSX'],
  },
  {
    id: 'backend',
    title: 'Backend & Tooling',
    icon: 'Database',
    skills: ['Supabase', 'Git & GitHub', 'AI-Assisted Workflows'],
  },
]

// -------------------------------------------------------------- projects
// links.live / links.repo: '#' means "not supplied yet" — the UI shows a
// disabled "coming soon" state instead of a dead link.
export const projects = [
  {
    id: 'boli',
    title: 'Boli',
    context: 'Supabase Hackathon',
    icon: 'Languages',
    summary:
      'An interactive 3D world where users connect with each other based on the languages they speak.',
    description:
      'Boli is a hackathon project built around an interactive 3D globe powered by react-globe.gl. Users appear on the world and connect with one another based on the languages they speak, backed by Supabase.',
    highlights: [
      'Interactive 3D globe built with react-globe.gl',
      'Language-based matching connects users with each other',
      'Supabase backend, built for a Supabase hackathon',
    ],
    tags: ['react-globe.gl', 'Supabase', '3D Globe', 'Hackathon'],
    links: {
      live: '#', // TODO: add Boli live URL
      repo: '#', // TODO: add Boli repository URL
    },
  },
  {
    id: 'orbitwork',
    title: 'OrbitWork',
    context: 'Hackathon Application',
    icon: 'Orbit',
    summary:
      'An interactive 3D globe for discovering talent and companies, with point scaling and filtering.',
    description:
      'OrbitWork is a hackathon application built with Next.js and Supabase. Talent and companies are plotted on an interactive 3D globe, with point scaling and filtering to make discovery visual and fast.',
    highlights: [
      'Interactive 3D globe for talent & company discovery',
      'Point scaling and filtering directly on the globe',
      'Built with Next.js and Supabase',
    ],
    tags: ['Next.js', 'Supabase', '3D Globe', 'Hackathon'],
    links: {
      live: '#', // TODO: add OrbitWork live URL
      repo: '#', // TODO: add OrbitWork repository URL
    },
  },
  {
    id: 'yasir-exe',
    title: 'YASIR.EXE — The Digital Universe',
    context: 'Personal Portfolio',
    icon: 'Fingerprint',
    summary:
      'This site: an interactive 3D personal portfolio with a procedural fingerprint hero and an orbital navigation universe.',
    description:
      'The portfolio you are exploring. Built with React and Vite, with 3D scenes in Three.js / React Three Fiber and motion by GSAP and Framer Motion. The hero is a procedurally generated fingerprint rendered with custom shaders, and the Digital Universe is an orbital hub whose camera flies to each section.',
    highlights: [
      'Procedural 3D fingerprint hero rendered with custom GLSL shaders',
      'Orbital navigation hub with a smooth, damped camera rig',
      'Respects reduced-motion settings, with fallbacks when WebGL is unavailable',
    ],
    tags: ['React', 'Vite', 'Three.js', 'React Three Fiber', 'GSAP', 'Framer Motion'],
    links: {
      live: '#', // TODO: add the deployed portfolio URL
      repo: '#', // TODO: add the portfolio repository URL
    },
  },
]

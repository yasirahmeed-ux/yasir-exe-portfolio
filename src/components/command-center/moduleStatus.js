import { siteConfig } from '@/data/siteConfig'
import { projects } from '@/data/portfolioData'
import { isPlaceholderUrl } from '@/data/links'

/** Count of project links (live + repo) that have real URLs. */
export function publishedLinkCount() {
  const all = projects.flatMap((p) => [p.links.live, p.links.repo])
  return { published: all.filter((href) => !isPlaceholderUrl(href)).length, total: all.length }
}

/**
 * Derives a module's status from REAL state (no simulated values):
 * WebGL support, whether a contact email is configured, how many project
 * links are published. Returns { tone, text, online }.
 */
export function resolveModuleStatus(module, telemetry) {
  switch (module.kind) {
    case 'webgl':
      return telemetry.webgl
        ? { tone: 'online', text: 'Online', online: true }
        : { tone: 'fallback', text: 'CSS fallback', online: false }
    case 'local':
      return { tone: 'online', text: 'Local engine', online: true }
    case 'contact':
      return siteConfig.contactEmail
        ? { tone: 'online', text: 'Mailto ready', online: true }
        : { tone: 'standby', text: 'Not configured', online: false }
    case 'links': {
      const { published, total } = publishedLinkCount()
      return published === total
        ? { tone: 'online', text: `${published}/${total} live`, online: true }
        : { tone: 'standby', text: `${published}/${total} published`, online: false }
    }
    default:
      return { tone: 'pending', text: 'Unknown', online: false }
  }
}

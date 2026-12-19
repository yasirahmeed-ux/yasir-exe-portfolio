import { useCallback, useState } from 'react'
import Navbar from '@/components/Navbar'
import LoadingScreen from '@/components/LoadingScreen'
import Footer from '@/components/Footer'
import NavigationProvider from '@/components/NavigationProvider'
import HeroSection from '@/sections/HeroSection'
import UniverseSection from '@/sections/UniverseSection'
import AboutSection from '@/sections/AboutSection'
import SkillsSection from '@/sections/SkillsSection'
import ProjectsSection from '@/sections/ProjectsSection'
import CommandCenterSection from '@/sections/CommandCenterSection'
import ContactSection from '@/sections/ContactSection'
import PortfolioAssistant from '@/components/PortfolioAssistant'
import { sectionIds } from '@/data/siteConfig'
import { useLoadingProgress } from '@/hooks/useLoadingProgress'

/**
 * App shell — single-page layout with hash-anchor navigation (no router).
 *
 *   NavigationProvider   shared active/hovered section + navigateTo()
 *     LoadingScreen      overlay, fades out when loaded + 3D scene ready
 *     Navbar             fixed, synced with the active section
 *     <main>
 *       HeroSection      #home     — 3D fingerprint
 *       UniverseSection  #universe — interactive 3D navigation hub
 *       AboutSection     #about    — profile + education
 *       SkillsSection    #skills   — grouped toolkit
 *       ProjectsSection       #projects       — project cards + detail modal
 *       CommandCenterSection  #command-center — neural core + HUD layers (demo)
 *       ContactSection        #contact        — inquiry form + socials
 *     Footer
 *     PortfolioAssistant  floating local chat widget
 *
 * Section ids must match siteConfig.navLinks / sectionIds — the navbar,
 * scroll-spy and universe nodes all navigate by these ids.
 */
export default function App() {
  // Flipped by the hero canvas once its first frame renders (or it falls back)
  const [sceneReady, setSceneReady] = useState(false)
  const handleSceneReady = useCallback(() => setSceneReady(true), [])

  // drei useProgress state, reported from inside the lazy 3D chunk
  const [assets, setAssets] = useState(undefined)

  const { progress, isLoaded } = useLoadingProgress({ sceneReady, assets })

  return (
    <NavigationProvider sectionIds={sectionIds}>
      <LoadingScreen progress={progress} visible={!isLoaded} />

      <Navbar />

      <main>
        <HeroSection
          ready={isLoaded}
          onSceneReady={handleSceneReady}
          onAssetProgress={setAssets}
        />
        <UniverseSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <CommandCenterSection />
        <ContactSection />
      </main>

      <Footer />
      <PortfolioAssistant />
    </NavigationProvider>
  )
}

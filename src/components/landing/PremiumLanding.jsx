import { SmoothScrollProvider } from '../../context/SmoothScrollContext'
import useLenisScroll from '../../hooks/useLenisScroll'
import heroBg from '../../assets/heroBg.png'
import LandingFeatures from './LandingFeatures'
import LandingFooter from './LandingFooter'
import LandingHowItWorks from './LandingHowItWorks'
import InteractiveAstroBackdrop from './InteractiveAstroBackdrop'
import LandingNavbar from './LandingNavbar'
import LandingHero from './LandingHero'

/** Full-bleed `heroBg` only — no overlays. */
export default function PremiumLanding({ onBrowse, onTryAI, onOpenFeedbacks }) {
  const { scrollTo } = useLenisScroll({ enabled: true })

  return (
    <SmoothScrollProvider scrollTo={scrollTo}>
    <div className="landing-root relative flex min-h-screen flex-col overflow-x-clip bg-black font-sans text-white antialiased">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroBg})` }}
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <LandingNavbar />

        <main id="landing-home" className="flex flex-1 scroll-mt-[5.5rem] flex-col">
          <LandingHero onBrowse={onBrowse} onTryAI={onTryAI} />
          <InteractiveAstroBackdrop>
            <LandingFeatures />
            <LandingHowItWorks onBrowse={onBrowse} onOpenFeedbacks={onOpenFeedbacks} />
            <LandingFooter />
          </InteractiveAstroBackdrop>
        </main>
      </div>
    </div>
    </SmoothScrollProvider>
  )
}

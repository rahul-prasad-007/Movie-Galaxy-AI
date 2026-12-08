import { useState } from 'react'
import PremiumLanding from '../components/landing/PremiumLanding'
import HomePage from '../pages/HomePage'
import LandingFeedbacksPage from '../pages/LandingFeedbacksPage'

export default function App() {
  const [phase, setPhase] = useState('landing')

  if (phase === 'feedbacks') {
    return (
      <LandingFeedbacksPage
        onBack={() => setPhase('landing')}
        onBrowse={() => setPhase('browse')}
      />
    )
  }

  if (phase === 'landing') {
    return (
      <PremiumLanding
        onBrowse={() => setPhase('browse')}
        onTryAI={() => setPhase('ai')}
        onOpenFeedbacks={() => setPhase('feedbacks')}
      />
    )
  }

  return <HomePage launchWithAi={phase === 'ai'} onBack={() => setPhase('landing')} />
}

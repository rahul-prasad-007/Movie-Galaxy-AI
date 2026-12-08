export default function Navbar({
  onBack,
  onOpenAIMode,
  showAIModeButton,
  compact = false,
}) {
  return (
    <header className={`navbar${compact ? ' navbar--compact' : ''}`}>
      <div className="navbar-topbar navbar-topbar--sticky">
        {onBack ?
          <button type="button" className="navbar-back-btn" onClick={onBack}>
            ← Back
          </button>
        : <span className="navbar-topbar-slot" aria-hidden />}
        {showAIModeButton ?
          <button type="button" className="ai-mode-navbar-btn" onClick={onOpenAIMode}>
            ✨ AI Mode
          </button>
        : <span className="navbar-topbar-slot" aria-hidden />}
      </div>
      <div className="navbar-hero">
        <span className="navbar-logo" aria-hidden>
          🎬
        </span>
        <h1 className="navbar-title">
          <span className="navbar-title-movie">Movie</span>{' '}
          <span className="navbar-title-galaxy">Galaxy</span>
        </h1>
        <p className="navbar-tagline">
          Search, discover and save your{' '}
          <span className="navbar-tagline-accent">favorite</span> movies.
        </p>
      </div>
    </header>
  )
}

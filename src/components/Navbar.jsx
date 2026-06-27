export default function Navbar({ onBack, onOpenAIMode, showAIModeButton }) {
  return (
    <header className="navbar">
      {onBack ?
        <div className="navbar-back">
          <button type="button" className="navbar-back-btn" onClick={onBack}>
            ← Back
          </button>
        </div>
      : null}
      <div className="navbar-toolbar">
        {showAIModeButton ?
          <button type="button" className="ai-mode-navbar-btn" onClick={onOpenAIMode}>
            ✨ AI Mode
          </button>
        : null}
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

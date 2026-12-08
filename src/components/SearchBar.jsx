import { motion } from 'framer-motion'

function suggestionPosterUrl(posterPath) {
  if (!posterPath) return null
  return `https://image.tmdb.org/t/p/w92${posterPath}`
}

function VoiceBars() {
  return (
    <div className="voice-wave-bars" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={String(i)} className="voice-wave-bar" style={{ '--bar-i': i }} />
      ))}
    </div>
  )
}

export default function SearchBar({
  movieInput,
  setMovieInput,
  suggestions,
  currentSuggestion,
  onSuggestionClick,
  onNavigateSuggestions,
  genres,
  genre,
  onGenreChange,
  year,
  onYearChange,
  years,
  onSearch,
  onTrending,
  onTopRated,
  voiceListening,
  voiceLiveLine,
  onVoiceToggle,
}) {
  const voicePanelVisible = Boolean(voiceListening || voiceLiveLine)

  return (
    <section className="browse-search-section" aria-label="Search movies">
      <p className="browse-search-hint">
        Find titles by name, genre, or release year in seconds.
      </p>

      <div className="browse-search-shell-wrap">
        <div className="browse-search-shell browse-search-shell--live">
          <div className="browse-search-row">
            <div className="browse-search-input-wrap">
              <span className="browse-search-icon" aria-hidden>
                🔍
              </span>
              <input
                className="browse-search-input"
                value={movieInput}
                placeholder="Search movies, actors, directors..."
                onChange={(e) => setMovieInput(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    onSearch()
                    return
                  }
                  onNavigateSuggestions(event)
                }}
                autoComplete="off"
                aria-label="Search movies"
                aria-expanded={suggestions.length > 0}
                aria-controls={suggestions.length > 0 ? 'suggestions' : undefined}
              />

              {voicePanelVisible ?
                <div
                  className={`voice-live-hud glass-panel-inner ${voiceListening ? 'voice-live-hud--active' : ''}`}
                >
                  {voiceListening ?
                    <div className="voice-live-meta">
                      <span className="voice-live-indicator" aria-hidden />
                      <span className="voice-live-label mono-hint">Listening</span>
                    </div>
                  : null}
                  <VoiceBars />
                  <p className="voice-live-caption" aria-live="polite" role="status">
                    {voiceLiveLine ?
                      <span>{voiceLiveLine}</span>
                    : voiceListening ?
                      <span className="voice-live-placeholder">Speak a movie title…</span>
                    : null}
                  </p>
                </div>
              : null}
            </div>

            <select
              className="browse-filter-select"
              value={genre}
              onChange={(e) => onGenreChange(e.target.value)}
              aria-label="Filter by genre"
            >
              <option value="">🍿 All Genres</option>
              {genres.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              className="browse-filter-select"
              value={year}
              onChange={(e) => onYearChange(e.target.value)}
              aria-label="Filter by year"
            >
              <option value="">📅 All Years</option>
              {years.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button type="button" className="browse-search-submit" onClick={onSearch}>
              🔍 Search
            </button>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div
            id="suggestions"
            className="browse-suggestions browse-suggestions--dropdown"
            role="listbox"
            aria-label="Movie suggestions"
          >
            {suggestions.map((movie, index) => {
              const posterSrc = suggestionPosterUrl(movie.poster_path)
              const year = movie.release_date?.split('-')[0] || 'N/A'

              return (
                <div
                  key={movie.id}
                  role="option"
                  aria-selected={currentSuggestion === index}
                  tabIndex={0}
                  onClick={() => onSuggestionClick(movie)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') onSuggestionClick(movie)
                  }}
                  className={`browse-suggestion-item${
                    currentSuggestion === index ? ' highlighted' : ''
                  }`}
                >
                  {posterSrc ?
                    <img
                      className="browse-suggestion-poster"
                      src={posterSrc}
                      alt=""
                      loading="lazy"
                      width={36}
                      height={54}
                      decoding="async"
                    />
                  : <span
                      className="browse-suggestion-poster browse-suggestion-poster--placeholder"
                      aria-hidden
                    >
                      {movie.title?.charAt(0) || '?'}
                    </span>
                  }
                  <span className="browse-suggestion-label">
                    <span className="browse-suggestion-title">{movie.title}</span>
                    <span className="browse-suggestion-year"> ({year})</span>
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="browse-quick-actions">
        <button type="button" className="browse-chip-btn" onClick={onTrending}>
          🔥 Trending
        </button>
        <button type="button" className="browse-chip-btn" onClick={onTopRated}>
          ⭐ Top Rated
        </button>

        <div className="browse-voice-block">
          <motion.button
            type="button"
            className={`voice-mic-btn browse-voice-mic ${voiceListening ? 'voice-mic-btn--listening' : ''}`}
            onClick={onVoiceToggle}
            aria-label={voiceListening ? 'Stop voice search' : 'Start voice search'}
            aria-pressed={voiceListening}
            whileHover={{ scale: voiceListening ? 1 : 1.05 }}
            whileTap={{ scale: 0.94 }}
          >
            <span className="voice-mic-pulse-ring" aria-hidden />
            <svg
              className="voice-mic-svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 17a5 5 0 005-5V7a5 5 0 10-10 0v5a5 5 0 005 5z" />
              <path d="M19 11a7 7 0 01-14 0" />
              <path d="M12 18v4M9 22h6" />
            </svg>
          </motion.button>
          <div className="browse-voice-copy">
            <span className="browse-voice-label">Voice Search</span>
            <span className="browse-voice-sub">
              {voiceListening ? 'Listening…' : 'Tap to speak'}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function SearchControls({
  movieInput,
  setMovieInput,
  suggestions,
  currentSuggestion,
  onSuggestionClick,
  onNavigateSuggestions,
  voiceStatus,
  genres,
  genre,
  onGenreChange,
  year,
  onYearChange,
  years,
}) {
  return (
    <div className="controls">
      <div className="search-wrapper relative">
        <input
          value={movieInput}
          placeholder="Search movie..."
          onChange={(e) => setMovieInput(e.target.value)}
          onKeyDown={onNavigateSuggestions}
          autoComplete="off"
        />
        <p style={{ textAlign: 'center', color: 'var(--accent2)', marginTop: '5px' }}>
          {voiceStatus}
        </p>
        {suggestions.length > 0 && (
          <div id="suggestions">
            {suggestions.map((movie, index) => (
              <div
                key={movie.id}
                role="button"
                tabIndex={0}
                onClick={() => onSuggestionClick(movie)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') onSuggestionClick(movie)
                }}
                className={currentSuggestion === index ? 'highlighted' : ''}
              >
                {movie.title} ({movie.release_date?.split('-')[0] || 'N/A'})
              </div>
            ))}
          </div>
        )}
      </div>

      <select
        value={genre}
        onChange={(e) => onGenreChange(e.target.value)}
      >
        <option value="">🎭 All Genres</option>
        {genres.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        value={year}
        onChange={(e) => onYearChange(e.target.value)}
      >
        <option value="">📆 All Years</option>
        {years.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  )
}

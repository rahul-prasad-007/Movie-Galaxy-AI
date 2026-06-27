export default function ActionTabs({
  onSearch,
  onVoice,
  onTrending,
  onTopRated,
}) {
  return (
    <div className="tabs">
      <button onClick={onSearch}>
        🔍 Search
      </button>
      <button onClick={onVoice}>
        🎙️ Voice
      </button>
      <button onClick={onTrending}>
        🔥 Trending
      </button>
      <button onClick={onTopRated}>
        ⭐ Top Rated
      </button>
    </div>
  )
}

import { displayWatchlistTitle } from '../../lib/personalization'
import PopcornCtaArt from '../shared/PopcornCtaArt'

export default function Watchlist({ watchlist, onClear, onExploreMovies }) {
  const isEmpty = watchlist.length === 0

  return (
    <div className="galaxy-panel galaxy-panel--watchlist">
      <div className="galaxy-panel__inner">
        <section className="watchlist watchlist-card" aria-labelledby="watchlist-heading">
          <h2 id="watchlist-heading" className="watchlist-heading">
            <span aria-hidden>🔖</span> Your Watchlist
          </h2>

          {isEmpty ?
            <div className="watchlist-empty">
              <div className="watchlist-empty-body">
                <div className="watchlist-add-slot" aria-hidden>
                  +
                </div>
                <div className="watchlist-empty-copy">
                  <p className="watchlist-empty-title">Your watchlist is empty</p>
                  <p className="watchlist-empty-sub">
                    Start exploring and add movies you love.
                  </p>
                </div>
                <div className="watchlist-empty-art">
                  <PopcornCtaArt size="compact" />
                </div>
              </div>
              <button type="button" className="watchlist-explore-btn" onClick={onExploreMovies}>
                ✨ Explore Movies
              </button>
            </div>
          : <>
              <ul id="watchlist" className="watchlist-items">
                {watchlist.map((movie, index) => {
                  const title = displayWatchlistTitle(movie)
                  return (
                    <li key={`${title}-${index}`}>
                      {title}
                    </li>
                  )
                })}
              </ul>
              <button type="button" onClick={onClear} className="clear-btn watchlist-clear-btn">
                🗑️ Clear Watchlist
              </button>
            </>
          }
        </section>
      </div>
    </div>
  )
}

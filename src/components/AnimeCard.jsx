import React, { useState, useEffect, useRef } from 'react';

function AnimeCard({ anime, status = {}, onToggle, onCardClick }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleToggle = (field) => {
    if (!onToggle) return;
    const nextValue = !status?.[field];
    onToggle({ [field]: nextValue });
    setOpen(false);
  };

  const handleCardClick = (e) => {
    // Don't open modal if clicking on options button
    if (e.target.closest('.card-actions')) return;
    if (onCardClick) {
      onCardClick(anime);
    }
  };

  const cover = anime?.images?.jpg?.image_url || anime?.images?.webp?.image_url;
  const hasStatus = status?.inWatchlist || status?.watched || status?.favourite;

  return (
    <article className="anime-card" onClick={handleCardClick}>
      {hasStatus && (
        <div className="status-badges">
          {status?.inWatchlist && <span className="badge watchlist">Watchlist</span>}
          {status?.watched && <span className="badge watched">Watched</span>}
          {status?.favourite && <span className="badge favourite">Favourite</span>}
        </div>
      )}
      <div className="card-clickable">
        <figure>
          {cover ? (
            <img src={cover} alt={anime.title} />
          ) : (
            <div className="image-placeholder">No image</div>
          )}
        </figure>
        <h3>{anime.title}</h3>
      </div>
      <div className="card-actions" ref={menuRef}>
        <button type="button" className="options-trigger" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Options'}
        </button>
        {open && (
          <div className="options-menu">
            <button type="button" onClick={() => handleToggle('inWatchlist')}>
              {status?.inWatchlist ? '✓ Remove from Watchlist' : '+ Add to Watchlist'}
            </button>
            <button type="button" onClick={() => handleToggle('watched')}>
              {status?.watched ? '✓ Remove from Watched' : '+ Mark as Watched'}
            </button>
            <button type="button" onClick={() => handleToggle('favourite')}>
              {status?.favourite ? '❤️ Remove from Favourites' : '🤍 Add to Favourites'}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default AnimeCard;
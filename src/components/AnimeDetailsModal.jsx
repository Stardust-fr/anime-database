import React, { useEffect, useState } from 'react';
import { fetchAnimeDetails } from '../api/client';
import { useUserAnime } from '../context/UserAnimeContext';

function AnimeDetailsModal({ anime, isOpen, onClose }) {
  const { userAnimeMap, updateAnime } = useUserAnime();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const status = userAnimeMap[anime?.mal_id] || {};

  useEffect(() => {
    if (!isOpen || !anime) return;

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        // Try to get full details, fallback to basic anime object
        const fullDetails = await fetchAnimeDetails(anime.mal_id);
        setDetails(fullDetails || anime);
      } catch (err) {
        console.error('Failed to load anime details', err);
        setError('Failed to load details');
        setDetails(anime); // Fallback to basic info
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [isOpen, anime]);

  const handleToggle = (field) => {
    if (!updateAnime || !anime) return;
    const nextValue = !status?.[field];
    updateAnime(anime.mal_id, details || anime, { [field]: nextValue });
  };

  if (!isOpen || !anime) return null;

  const data = details || anime;
  const cover = data?.images?.jpg?.large_image_url || data?.images?.jpg?.image_url || data?.images?.webp?.image_url;
  const synopsis = data?.synopsis || 'No synopsis available.';
  const episodes = data?.episodes || 'Unknown';
  const statusText = data?.status || 'Unknown';
  const score = data?.score || null;
  const year = data?.year || data?.aired?.prop?.from?.year || null;
  const genres = data?.genres || [];
  const studios = data?.studios || [];
  const source = data?.source || 'Unknown';
  const duration = data?.duration || 'Unknown';
  const rating = data?.rating || 'Unknown';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {loading ? (
          <div className="modal-loading">
            <div className="spinner"></div>
            <p>Loading details...</p>
          </div>
        ) : error && !data ? (
          <div className="modal-error">{error}</div>
        ) : (
          <>
            <div className="modal-header">
              <div className="modal-cover">
                {cover ? (
                  <img src={cover} alt={data.title} />
                ) : (
                  <div className="image-placeholder">No image</div>
                )}
              </div>
              <div className="modal-info">
                <h2>{data.title}</h2>
                {data.title_english && data.title_english !== data.title && (
                  <h3 className="modal-title-english">{data.title_english}</h3>
                )}
                <div className="modal-meta">
                  {score && (
                    <div className="meta-item">
                      <span className="meta-label">Score:</span>
                      <span className="meta-value score">{score}</span>
                    </div>
                  )}
                  {episodes && (
                    <div className="meta-item">
                      <span className="meta-label">Episodes:</span>
                      <span className="meta-value">{episodes}</span>
                    </div>
                  )}
                  {year && (
                    <div className="meta-item">
                      <span className="meta-label">Year:</span>
                      <span className="meta-value">{year}</span>
                    </div>
                  )}
                  <div className="meta-item">
                    <span className="meta-label">Status:</span>
                    <span className="meta-value">{statusText}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Source:</span>
                    <span className="meta-value">{source}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Duration:</span>
                    <span className="meta-value">{duration}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Rating:</span>
                    <span className="meta-value">{rating}</span>
                  </div>
                </div>
                {genres.length > 0 && (
                  <div className="modal-genres">
                    {genres.map((genre) => (
                      <span key={genre.mal_id || genre.name} className="genre-tag">
                        {genre.name}
                      </span>
                    ))}
                  </div>
                )}
                {studios.length > 0 && (
                  <div className="modal-studios">
                    <span className="meta-label">Studios:</span>
                    {studios.map((studio, idx) => (
                      <span key={studio.mal_id || idx} className="studio-name">
                        {studio.name}
                        {idx < studios.length - 1 && ', '}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="modal-body">
              <div className="modal-section">
                <h3>Synopsis</h3>
                <p className="modal-synopsis">{synopsis}</p>
              </div>

              <div className="modal-actions">
                <h3>Manage Lists</h3>
                <div className="action-buttons">
                  <button
                    type="button"
                    className={`action-btn ${status?.inWatchlist ? 'active' : ''}`}
                    onClick={() => handleToggle('inWatchlist')}
                  >
                    {status?.inWatchlist ? '✓ In Watchlist' : '+ Add to Watchlist'}
                  </button>
                  <button
                    type="button"
                    className={`action-btn ${status?.watched ? 'active' : ''}`}
                    onClick={() => handleToggle('watched')}
                  >
                    {status?.watched ? '✓ Watched' : '+ Mark as Watched'}
                  </button>
                  <button
                    type="button"
                    className={`action-btn favourite ${status?.favourite ? 'active' : ''}`}
                    onClick={() => handleToggle('favourite')}
                  >
                    {status?.favourite ? '❤️ Favourited' : '🤍 Add to Favourites'}
                  </button>
                </div>
              </div>

              {data.url && (
                <div className="modal-external-link">
                  <a href={data.url} target="_blank" rel="noreferrer" className="external-link">
                    View on MyAnimeList →
                  </a>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AnimeDetailsModal;



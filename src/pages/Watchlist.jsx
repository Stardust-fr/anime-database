import React, { useEffect, useState } from 'react';
import AnimeCard from '../components/AnimeCard';
import AnimeDetailsModal from '../components/AnimeDetailsModal';
import { useUserAnime } from '../context/UserAnimeContext';
import MainNav from '../components/MainNav';

function Watchlist() {
  const { userAnimeMap, refreshUserAnime, updateAnime } = useUserAnime();
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    refreshUserAnime();
  }, [refreshUserAnime]);

  const watchlist = Object.values(userAnimeMap).filter((item) => item.inWatchlist);
  const totalWatchlist = watchlist.length;

  const handleCardClick = (anime) => {
    setSelectedAnime(anime);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAnime(null);
  };

  return (
    <>
      <div className="content-wrap">
        <main>
          <div className="main-head">
            <MainNav />
            <div className="page-header">
              <h2>Watchlist</h2>
              {totalWatchlist > 0 && (
                <span className="count-badge">Total: {totalWatchlist}</span>
              )}
            </div>
          </div>
          <div className="anime-list">
            {watchlist.length === 0 ? (
              <div className="empty-state">Your watchlist is empty. Add some anime to watch! 📺</div>
            ) : (
              watchlist.map((item) => (
                <AnimeCard
                  key={item.mal_id}
                  anime={item.anime}
                  status={item}
                  onToggle={(updates) => updateAnime(item.mal_id, item.anime, updates)}
                  onCardClick={handleCardClick}
                />
              ))
            )}
          </div>
        </main>
      </div>
      <AnimeDetailsModal
        anime={selectedAnime}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}

export default Watchlist;



import React, { useEffect, useState } from 'react';
import AnimeCard from '../components/AnimeCard';
import AnimeDetailsModal from '../components/AnimeDetailsModal';
import { useUserAnime } from '../context/UserAnimeContext';
import MainNav from '../components/MainNav';

function Watched() {
  const { userAnimeMap, refreshUserAnime, updateAnime } = useUserAnime();
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    refreshUserAnime();
  }, [refreshUserAnime]);

  const watchedList = Object.values(userAnimeMap).filter((item) => item.watched);
  const totalWatched = watchedList.length;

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
              <h2>Watched</h2>
              {totalWatched > 0 && (
                <span className="count-badge">Total: {totalWatched}</span>
              )}
            </div>
          </div>
          <div className="anime-list">
            {watchedList.length === 0 ? (
              <div className="empty-state">You haven't marked anything as watched yet. Start tracking your progress! ✅</div>
            ) : (
              watchedList.map((item) => (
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

export default Watched;



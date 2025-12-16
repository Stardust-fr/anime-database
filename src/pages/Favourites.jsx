import React, { useEffect, useState } from 'react';
import AnimeCard from '../components/AnimeCard';
import AnimeDetailsModal from '../components/AnimeDetailsModal';
import { useUserAnime } from '../context/UserAnimeContext';
import MainNav from '../components/MainNav';

function Favourites() {
  const { userAnimeMap, refreshUserAnime, updateAnime } = useUserAnime();
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    refreshUserAnime();
  }, [refreshUserAnime]);

  const favourites = Object.values(userAnimeMap).filter((item) => item.favourite);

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
            <h2>Favourites</h2>
          </div>
          <div className="anime-list">
            {favourites.length === 0 ? (
              <div className="empty-state">No favourites yet. Start adding some! ❤️</div>
            ) : (
              favourites.map((item) => (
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

export default Favourites;



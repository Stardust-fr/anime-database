import React, { useEffect, useState } from 'react';
import AnimeCard from '../components/AnimeCard';
import Sidebar from '../components/Sidebar';
import AnimeDetailsModal from '../components/AnimeDetailsModal';
import { fetchTrending, searchAnime } from '../api/client';
import { useUserAnime } from '../context/UserAnimeContext';
import MainNav from '../components/MainNav';

function Home() {
  const { userAnimeMap, updateAnime } = useUserAnime();
  const [topAnime, setTopAnime] = useState([]);
  const [animeList, setAnimeList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadTrending = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTrending();
      setTopAnime(data.slice(0, 5));
      setAnimeList(data);
    } catch (err) {
      setError('Failed to load trending anime.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrending();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) {
      loadTrending();
      return;
    }
    setLoading(true);
    setError('');
    try {
      const results = await searchAnime(trimmed);
      setAnimeList(results);
    } catch (err) {
      setError('Failed to search anime.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
        <Sidebar topAnime={topAnime}></Sidebar>
        <main>
          <div className="main-head">
            <MainNav />

            <form className="search-box" onSubmit={handleSearch}>
              <input
                type="search"
                placeholder="Search for Anime"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
          </div>

          <div className="anime-list">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading anime...</p>
              </div>
            ) : error ? (
              <div className="error-state">{error}</div>
            ) : animeList && animeList.length > 0 ? (
              animeList.map((anime) => (
                <AnimeCard
                  key={anime.mal_id}
                  anime={anime}
                  status={userAnimeMap[anime.mal_id]}
                  onToggle={(updates) => updateAnime(anime.mal_id, anime, updates)}
                  onCardClick={handleCardClick}
                />
              ))
            ) : (
              <div className="empty-state">No anime found. Try searching!</div>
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

export default Home;

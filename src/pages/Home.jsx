import React, { useEffect, useState } from 'react';
import AnimeCard from '../components/AnimeCard';
import Sidebar from '../components/Sidebar';
import AnimeDetailsModal from '../components/AnimeDetailsModal';
import { fetchTrending, searchAnime, fetchAnimeByGenre } from '../api/client';
import { useUserAnime } from '../context/UserAnimeContext';
import MainNav from '../components/MainNav';

function Home() {
  const { userAnimeMap, updateAnime } = useUserAnime();
  const [topAnime, setTopAnime] = useState([]);
  const [animeList, setAnimeList] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mode, setMode] = useState('trending'); // 'trending', 'search', or 'genre'

  const loadTrending = async (page = 1, append = false) => {
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError('');
    try {
      const data = await fetchTrending(25, page);
      if (append) {
        setAnimeList(prev => [...prev, ...data]);
      } else {
        setAnimeList(data);
        if (data.length > 0) {
          setTopAnime(data.slice(0, 5));
        }
      }
      setHasMore(data.length === 25); // If we got less than 25, no more pages
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to load trending anime.');
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadTrending(1, false);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) {
      setMode('trending');
      setSelectedGenre('');
      setSelectedGenreId(null);
      loadTrending(1, false);
      return;
    }
    setMode('search');
    setSelectedGenre('');
    setSelectedGenreId(null);
    setLoading(true);
    setError('');
    try {
      const results = await searchAnime(trimmed, 25, 1);
      setAnimeList(results);
      setHasMore(results.length === 25);
      setCurrentPage(1);
    } catch (err) {
      setError('Failed to search anime.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    
    const nextPage = currentPage + 1;
    setLoadingMore(true);
    setError('');
    
    try {
      let data;
      if (mode === 'genre' && selectedGenreId) {
        data = await fetchAnimeByGenre(selectedGenreId, 25, nextPage);
      } else if (mode === 'search' && search.trim()) {
        data = await searchAnime(search.trim(), 25, nextPage);
      } else {
        data = await fetchTrending(25, nextPage);
      }
      
      setAnimeList(prev => [...prev, ...data]);
      setHasMore(data.length === 25);
      setCurrentPage(nextPage);
    } catch (err) {
      setError('Failed to load more anime.');
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  };

  // Store available genres
  const [availableGenres, setAvailableGenres] = useState([]);

  // Extract unique genres from anime list and update available genres
  useEffect(() => {
    const genreMap = new Map();
    animeList.forEach((anime) => {
      const genres = anime?.genres || [];
      genres.forEach((genre) => {
        if (genre?.name && genre?.mal_id && !genreMap.has(genre.name)) {
          genreMap.set(genre.name, genre);
        }
      });
    });
    const uniqueGenres = Array.from(genreMap.values()).sort((a, b) => 
      a.name.localeCompare(b.name)
    );
    setAvailableGenres(prev => {
      // Merge with existing genres to keep all options
      const merged = new Map();
      prev.forEach(g => merged.set(g.name, g));
      uniqueGenres.forEach(g => merged.set(g.name, g));
      return Array.from(merged.values()).sort((a, b) => 
        a.name.localeCompare(b.name)
      );
    });
  }, [animeList]);

  const getUniqueGenres = () => availableGenres;

  // Handle genre filter change - fetch anime by genre
  useEffect(() => {
    if (!selectedGenre) {
      // Reset to trending if no genre selected
      if (mode === 'genre') {
        setMode('trending');
        setSelectedGenreId(null);
        loadTrending(1, false);
      }
      return;
    }

    // Find the genre ID from available genres
    const genre = availableGenres.find(g => g.name === selectedGenre);
    
    // Only proceed if we found the genre and it's different from current
    if (genre && genre.mal_id && selectedGenreId !== genre.mal_id) {
      setMode('genre');
      setSelectedGenreId(genre.mal_id);
      setCurrentPage(1);
      setLoading(true);
      setError('');
      
      // Load first page
      fetchAnimeByGenre(genre.mal_id, 25, 1)
        .then((data) => {
          setAnimeList(data);
          setHasMore(data.length === 25);
          setCurrentPage(1);
          // Auto-load second page if we got results
          if (data.length > 0) {
            return fetchAnimeByGenre(genre.mal_id, 25, 2);
          }
          return [];
        })
        .then((moreData) => {
          if (moreData.length > 0) {
            setAnimeList(prev => [...prev, ...moreData]);
            setHasMore(moreData.length === 25);
            setCurrentPage(2);
          }
        })
        .catch((err) => {
          setError('Failed to load anime by genre.');
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGenre]);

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
        <Sidebar topAnime={topAnime} onAnimeClick={handleCardClick}></Sidebar>
        <main>
          <div className="main-head">
            <MainNav />

            <div className="filters-container">
              <form className="search-box" onSubmit={handleSearch}>
                <input
                  type="search"
                  placeholder="Search for Anime"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </form>

              <div className="genre-filter">
                <label htmlFor="genre-select">Filter by Genre:</label>
                <select
                  id="genre-select"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="genre-select"
                >
                  <option value="">All Genres</option>
                  {getUniqueGenres().map((genre) => (
                    <option key={genre.mal_id || genre.name} value={genre.name}>
                      {genre.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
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
            
            {!loading && animeList.length > 0 && hasMore && (
              <div className="load-more-container">
                <button 
                  className="load-more-btn" 
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? 'Loading...' : 'Load More'}
                </button>
              </div>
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

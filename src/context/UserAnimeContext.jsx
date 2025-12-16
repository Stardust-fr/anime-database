/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { fetchUserAnime, upsertUserAnime } from '../api/client';

const UserAnimeContext = createContext(undefined);

export function UserAnimeProvider({ children }) {
  const [userAnimeMap, setUserAnimeMap] = useState({});
  const [loading, setLoading] = useState(false);

  const refreshUserAnime = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUserAnime();
      const nextMap = Object.fromEntries(data.map((item) => [item.mal_id, item]));
      setUserAnimeMap(nextMap);
    } catch (err) {
      console.error('Failed to load user anime', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUserAnime();
  }, [refreshUserAnime]);

  const updateAnime = useCallback(
    async (malId, anime, updates) => {
    try {
      const previous = userAnimeMap[malId] || {};
      const payload = {
        anime: previous.anime || anime,
        inWatchlist:
          updates.inWatchlist !== undefined ? !!updates.inWatchlist : !!previous.inWatchlist,
        watched: updates.watched !== undefined ? !!updates.watched : !!previous.watched,
        favourite: updates.favourite !== undefined ? !!updates.favourite : !!previous.favourite,
      };
      const saved = await upsertUserAnime(malId, payload);
      setUserAnimeMap((current) => ({
        ...current,
        [malId]: saved,
      }));
      } catch (err) {
        console.error('Failed to update anime', err);
      }
    },
    [userAnimeMap]
  );

  const value = useMemo(
    () => ({
      userAnimeMap,
      loading,
      refreshUserAnime,
      updateAnime,
    }),
    [loading, updateAnime, refreshUserAnime, userAnimeMap]
  );

  return <UserAnimeContext.Provider value={value}>{children}</UserAnimeContext.Provider>;
}

export function useUserAnime() {
  const context = useContext(UserAnimeContext);
  if (!context) {
    throw new Error('useUserAnime must be used within a UserAnimeProvider');
  }
  return context;
}


import express from 'express';
import UserAnime from '../models/UserAnime.js';
import { fetchAnimeById, fetchTrending, searchAnime } from '../services/jikan.js';

const router = express.Router();

router.get('/trending', async (req, res) => {
  try {
    const data = await fetchTrending();
    res.json(data);
  } catch (err) {
    console.error('Trending fetch failed', err);
    res.status(502).json({ error: 'Failed to load trending anime' });
  }
});

router.get('/search', async (req, res) => {
  const query = req.query.q?.trim();
  if (!query) {
    return res.status(400).json({ error: 'Missing search query' });
  }
  try {
    const data = await searchAnime(query);
    res.json(data);
  } catch (err) {
    console.error('Search fetch failed', err);
    res.status(502).json({ error: 'Failed to search anime' });
  }
});

router.get('/anime/:malId', async (req, res) => {
  const { malId } = req.params;
  const mal_id = Number(malId);
  if (!Number.isFinite(mal_id)) {
    return res.status(400).json({ error: 'Invalid mal_id' });
  }
  try {
    const data = await fetchAnimeById(mal_id);
    res.json(data);
  } catch (err) {
    console.error('Anime details fetch failed', err);
    res.status(502).json({ error: 'Failed to load anime details' });
  }
});

router.get('/user-anime', async (req, res) => {
  const { filter } = req.query;
  const conditions = {};
  if (filter === 'favourites') conditions.favourite = true;
  if (filter === 'watchlist') conditions.inWatchlist = true;
  if (filter === 'watched') conditions.watched = true;

  try {
    const items = await UserAnime.find(conditions).sort({ updatedAt: -1 });
    res.json(items);
  } catch (err) {
    console.error('Load user anime failed', err);
    res.status(500).json({ error: 'Failed to load user anime' });
  }
});

router.put('/user-anime/:malId', async (req, res) => {
  const { malId } = req.params;
  const mal_id = Number(malId);
  const { anime, inWatchlist, watched, favourite } = req.body || {};

  if (!Number.isFinite(mal_id)) {
    return res.status(400).json({ error: 'Invalid mal_id' });
  }

  try {
    let doc = await UserAnime.findOne({ mal_id });

    if (!doc) {
      const animePayload = anime || (await fetchAnimeById(mal_id));
      if (!animePayload) {
        return res.status(400).json({ error: 'Anime metadata is required' });
      }
      doc = new UserAnime({
        mal_id,
        anime: animePayload,
        inWatchlist: !!inWatchlist,
        watched: !!watched,
        favourite: !!favourite,
      });
    } else {
      if (anime) doc.anime = anime;
      if (inWatchlist !== undefined) doc.inWatchlist = !!inWatchlist;
      if (watched !== undefined) doc.watched = !!watched;
      if (favourite !== undefined) doc.favourite = !!favourite;
    }

    await doc.save();
    res.json(doc);
  } catch (err) {
    console.error('Update user anime failed', err);
    res.status(500).json({ error: 'Failed to save anime' });
  }
});

export default router;











import express from 'express';
import mongoose from 'mongoose';
import UserAnime from '../models/UserAnime.js';
import { fetchAnimeById, fetchTrending, searchAnime, fetchAnimeByGenre } from '../services/jikan.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 25;
    const page = parseInt(req.query.page) || 1;
    const data = await fetchTrending(limit, page);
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
    const limit = parseInt(req.query.limit) || 25;
    const page = parseInt(req.query.page) || 1;
    const data = await searchAnime(query, limit, page);
    res.json(data);
  } catch (err) {
    console.error('Search fetch failed', err);
    res.status(502).json({ error: 'Failed to search anime' });
  }
});

router.get('/anime-by-genre', async (req, res) => {
  const genreId = req.query.genreId;
  if (!genreId) {
    return res.status(400).json({ error: 'Missing genre ID' });
  }
  try {
    const limit = parseInt(req.query.limit) || 25;
    const page = parseInt(req.query.page) || 1;
    const data = await fetchAnimeByGenre(genreId, limit, page);
    res.json(data);
  } catch (err) {
    console.error('Genre fetch failed', err);
    res.status(502).json({ error: 'Failed to load anime by genre' });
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

router.get('/user-anime', authenticateToken, async (req, res) => {
  const { filter } = req.query;
  
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'User authentication required' });
  }
  
  // Convert userId to ObjectId if it's a string
  const userId = mongoose.Types.ObjectId.isValid(req.user.userId) 
    ? new mongoose.Types.ObjectId(req.user.userId)
    : req.user.userId;
  
  const conditions = { user: userId };
  if (filter === 'favourites') conditions.favourite = true;
  if (filter === 'watchlist') conditions.inWatchlist = true;
  if (filter === 'watched') conditions.watched = true;

  try {
    const items = await UserAnime.find(conditions).sort({ updatedAt: -1 });
    res.json(items);
  } catch (err) {
    console.error('Load user anime failed - Full error:', err);
    console.error('Error details:', err.message, err.stack);
    res.status(500).json({ 
      error: err.message || 'Failed to load user anime',
      details: process.env.NODE_ENV !== 'production' ? err.stack : undefined
    });
  }
});

router.put('/user-anime/:malId', authenticateToken, async (req, res) => {
  const { malId } = req.params;
  const mal_id = Number(malId);
  const { anime, inWatchlist, watched, favourite } = req.body || {};

  if (!Number.isFinite(mal_id)) {
    return res.status(400).json({ error: 'Invalid mal_id' });
  }

  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'User authentication required' });
  }

  try {
    // Convert userId to ObjectId if it's a string
    const userId = mongoose.Types.ObjectId.isValid(req.user.userId) 
      ? new mongoose.Types.ObjectId(req.user.userId)
      : req.user.userId;
    
    let doc = await UserAnime.findOne({ user: userId, mal_id });

    if (!doc) {
      // Create new document
      const animePayload = anime || (await fetchAnimeById(mal_id));
      if (!animePayload) {
        return res.status(400).json({ error: 'Anime metadata is required' });
      }
      doc = new UserAnime({
        user: userId,
        mal_id,
        anime: animePayload,
        inWatchlist: inWatchlist !== undefined ? !!inWatchlist : false,
        watched: watched !== undefined ? !!watched : false,
        favourite: favourite !== undefined ? !!favourite : false,
      });
    } else {
      // Update existing document
      if (anime) doc.anime = anime;
      if (inWatchlist !== undefined) doc.inWatchlist = !!inWatchlist;
      if (watched !== undefined) doc.watched = !!watched;
      if (favourite !== undefined) doc.favourite = !!favourite;
      // Ensure user field is set (shouldn't change, but just in case)
      if (!doc.user) {
        doc.user = userId;
      }
    }

    await doc.save();
    res.json(doc);
  } catch (err) {
    console.error('Update user anime failed - Full error:', err);
    console.error('Error name:', err.name);
    console.error('Error code:', err.code);
    console.error('Error message:', err.message);
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    
    // Handle duplicate key errors
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Anime already exists in your list' });
    }
    
    res.status(500).json({ 
      error: err.message || 'Failed to save anime',
      details: process.env.NODE_ENV !== 'production' ? err.stack : undefined
    });
  }
});

export default router;











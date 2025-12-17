/* eslint-env node */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import animeRoutes from './routes/animeRoutes.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-db';
const port = process.env.PORT || 5000;

// Connect to MongoDB before starting server
mongoose
  .connect(mongoUri)
  .then(async () => {
    console.log(`Connected to MongoDB at ${mongoUri}`);
    
    // Fix indexes on startup (drop old mal_id unique index if it exists)
    try {
      const UserAnimeModule = await import('./models/UserAnime.js');
      const UserAnime = UserAnimeModule.default;
      const collection = mongoose.connection.db.collection('user_anime');
      const indexes = await collection.indexes();
      
      console.log('Current indexes:', indexes.map(idx => ({ name: idx.name, key: idx.key, unique: idx.unique })));
      
      // Check if old mal_id unique index exists (without user field)
      const oldIndex = indexes.find(idx => {
        const keys = idx.key || {};
        const keyNames = Object.keys(keys);
        return keyNames.length === 1 && 
               keyNames[0] === 'mal_id' && 
               idx.unique === true;
      });

      if (oldIndex) {
        console.log('Found old mal_id unique index:', oldIndex.name, '- dropping it...');
        try {
          await collection.dropIndex(oldIndex.name);
          console.log('✓ Dropped old mal_id unique index');
        } catch (dropErr) {
          console.warn('Could not drop old index:', dropErr.message);
        }
      }

      // Ensure compound index exists
      try {
        await collection.createIndex({ user: 1, mal_id: 1 }, { unique: true, name: 'user_1_mal_id_1' });
        console.log('✓ Created compound unique index on (user, mal_id)');
      } catch (idxErr) {
        if (idxErr.code === 85 || idxErr.codeName === 'IndexOptionsConflict') {
          console.log('✓ Compound index already exists');
        } else {
          console.warn('Index creation note:', idxErr.message);
        }
      }
    } catch (idxFixErr) {
      console.warn('Index fix warning (non-critical):', idxFixErr.message);
    }
    
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
    });

    app.use('/api/auth', authRoutes);
    app.use('/api', animeRoutes);

    app.listen(port, () => {
      console.log(`API server listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });


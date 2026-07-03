/* eslint-env node */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import UserAnime from '../models/UserAnime.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-db';

async function fixIndexes() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const collection = mongoose.connection.db.collection('user_anime');
    
    // Get all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes);

    // Check if old mal_id unique index exists
    const malIdIndex = indexes.find(idx => 
      idx.key && idx.key.mal_id === 1 && Object.keys(idx.key).length === 1 && idx.unique
    );

    if (malIdIndex) {
      console.log('Found old mal_id unique index, dropping it...');
      await collection.dropIndex(malIdIndex.name);
      console.log('Dropped old mal_id index');
    }

    // Ensure compound index exists
    try {
      await UserAnime.collection.createIndex({ user: 1, mal_id: 1 }, { unique: true });
      console.log('Created compound index on user and mal_id');
    } catch (err) {
      if (err.code !== 85) { // Index already exists
        console.error('Error creating compound index:', err);
      } else {
        console.log('Compound index already exists');
      }
    }

    // List final indexes
    const finalIndexes = await collection.indexes();
    console.log('Final indexes:', finalIndexes);

    console.log('Index fix completed!');
    process.exit(0);
  } catch (err) {
    console.error('Error fixing indexes:', err);
    process.exit(1);
  }
}

fixIndexes();






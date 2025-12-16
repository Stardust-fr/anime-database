import mongoose from 'mongoose';

const UserAnimeSchema = new mongoose.Schema(
  {
    mal_id: { type: Number, required: true, unique: true },
    anime: { type: mongoose.Schema.Types.Mixed, required: true },
    inWatchlist: { type: Boolean, default: false },
    watched: { type: Boolean, default: false },
    favourite: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    collection: 'user_anime',
    versionKey: false,
  }
);

// Pre-save hook: updates `updatedAt` before saving
UserAnimeSchema.pre('save', function () {
  this.updatedAt = new Date();
});

// Pre-findOneAndUpdate hook: updates `updatedAt` for upserts/updates
UserAnimeSchema.pre('findOneAndUpdate', function () {
  // `this` refers to the query, not the document
  this.set({ updatedAt: new Date() });
});

// Optional: ensure virtuals and defaults are applied on update
UserAnimeSchema.set('runSettersOnQuery', true);

const UserAnime = mongoose.model('UserAnime', UserAnimeSchema);

export default UserAnime;








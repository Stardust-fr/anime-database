# Anime Database (React + Express + MongoDB)

Single-user anime browser backed by the Jikan API with saved lists (watchlist, watched, favourites) stored in MongoDB.

## Prerequisites
- Node.js 18+
- MongoDB running locally or in the cloud

## Setup
1) Install dependencies
```bash
npm install
```

2) Backend env (`.env` in project root)
```
MONGODB_URI=mongodb://127.0.0.1:27017/anime-db
PORT=5000
```

3) Frontend env (`.env` or `.env.local`)
```
VITE_API_URL=http://localhost:5000/api
```

## Run
- Backend only: `npm run server` (requires Mongo)
- Frontend only (Vite dev server): `npm run dev`
- Both together: `npm run dev:full` (uses concurrently; ensure Mongo is running)

Frontend dev server runs on port 5173 by default and proxies requests to the backend URL you set in `VITE_API_URL`.

If Mongo/back-end is down, search and trending will fall back directly to Jikan, but list actions (watchlist/watched/favourites) need the backend + Mongo running.

## API (backend)
- `GET /api/trending` – current/trending anime from Jikan (homepage default)
- `GET /api/search?q=` – search Jikan
- `GET /api/user-anime?filter=favourites|watchlist|watched` – list saved items
- `PUT /api/user-anime/:malId` – upsert/toggle list membership, body: `{ anime, inWatchlist, watched, favourite }`

## Notes
- Data is stored in the `user_anime` collection (one doc per `mal_id`).
- No auth; single default user.

const BASE_URL = 'https://api.jikan.moe/v4';

async function callJikan(path, params = '') {
  const url = `${BASE_URL}${path}${params ? `?${params}` : ''}`;
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Jikan error ${response.status}: ${text}`);
  }
  const data = await response.json();
  return data?.data || [];
}

export async function fetchTrending(limit = 25, page = 1) {
  return callJikan('/top/anime', `filter=bypopularity&limit=${limit}&page=${page}`);
}

export async function searchAnime(query, limit = 25, page = 1) {
  const encoded = encodeURIComponent(query);
  return callJikan('/anime', `q=${encoded}&limit=${limit}&page=${page}`);
}

export async function fetchAnimeByGenre(genreId, limit = 25, page = 1) {
  return callJikan('/anime', `genres=${genreId}&limit=${limit}&page=${page}`);
}

export async function fetchAnimeById(malId) {
  const data = await callJikan(`/anime/${malId}`);
  return data;
}













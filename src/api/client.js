const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const JIKAN_BASE = 'https://api.jikan.moe/v4';

async function handleResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }
  return response.json();
}

async function callBackend(path) {
  const res = await fetch(`${API_BASE}${path}`);
  return handleResponse(res);
}

async function callJikan(path) {
  const res = await fetch(`${JIKAN_BASE}${path}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Jikan request failed');
  }
  const data = await res.json();
  return data?.data || [];
}

export async function fetchTrending() {
  try {
    return await callBackend('/trending');
  } catch (err) {
    console.warn('Backend trending failed, falling back to Jikan:', err.message);
    return callJikan('/top/anime?filter=bypopularity&limit=12');
  }
}

export async function searchAnime(query) {
  const encoded = encodeURIComponent(query);
  try {
    return await callBackend(`/search?q=${encoded}`);
  } catch (err) {
    console.warn('Backend search failed, falling back to Jikan:', err.message);
    return callJikan(`/anime?q=${encoded}&limit=18`);
  }
}

export async function fetchUserAnime(filter) {
  const url = filter ? `/user-anime?filter=${filter}` : '/user-anime';
  const res = await fetch(`${API_BASE}${url}`);
  return handleResponse(res);
}

export async function upsertUserAnime(malId, payload) {
  const res = await fetch(`${API_BASE}/user-anime/${malId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function fetchAnimeDetails(malId) {
  try {
    return await callBackend(`/anime/${malId}`);
  } catch (err) {
    console.warn('Backend anime details failed, falling back to Jikan:', err.message);
    const data = await callJikan(`/anime/${malId}`);
    return data;
  }
}


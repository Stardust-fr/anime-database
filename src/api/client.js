const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const JIKAN_BASE = 'https://api.jikan.moe/v4';

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(errorData.error || 'Request failed');
  }
  return response.json();
}

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function callBackend(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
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

export async function fetchTrending(limit = 25, page = 1) {
  try {
    return await callBackend(`/trending?limit=${limit}&page=${page}`);
  } catch (err) {
    console.warn('Backend trending failed, falling back to Jikan:', err.message);
    return callJikan(`/top/anime?filter=bypopularity&limit=${limit}&page=${page}`);
  }
}

export async function searchAnime(query, limit = 25, page = 1) {
  const encoded = encodeURIComponent(query);
  try {
    return await callBackend(`/search?q=${encoded}&limit=${limit}&page=${page}`);
  } catch (err) {
    console.warn('Backend search failed, falling back to Jikan:', err.message);
    return callJikan(`/anime?q=${encoded}&limit=${limit}&page=${page}`);
  }
}

export async function fetchAnimeByGenre(genreId, limit = 25, page = 1) {
  try {
    return await callBackend(`/anime-by-genre?genreId=${genreId}&limit=${limit}&page=${page}`);
  } catch (err) {
    console.warn('Backend genre fetch failed, falling back to Jikan:', err.message);
    return callJikan(`/anime?genres=${genreId}&limit=${limit}&page=${page}`);
  }
}

export async function fetchUserAnime(filter) {
  const url = filter ? `/user-anime?filter=${filter}` : '/user-anime';
  return callBackend(url);
}

export async function upsertUserAnime(malId, payload) {
  return callBackend(`/user-anime/${malId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// Auth functions
export async function loginUser(email, password) {
  return callBackend('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function signupUser(username, email, password) {
  return callBackend('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export async function verifyToken(token) {
  const res = await fetch(`${API_BASE}/auth/verify`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(res);
}

export function logoutUser() {
  // Token is removed from localStorage in AuthContext
  return Promise.resolve();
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


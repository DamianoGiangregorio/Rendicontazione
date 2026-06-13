// frontend/src/lib/api.js

const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// Auth
export const api = {
  auth: {
    me:     () => request('/auth/me', { baseURL: '' }).catch(() => ({ user: null })),
    logout: () => fetch('/auth/logout', { method: 'POST', credentials: 'include' }),
  },

  corsi: {
    list:   ()         => request('/corsi'),
    create: (data)     => request('/corsi', { method: 'POST', body: data }),
    update: (id, data) => request(`/corsi/${id}`, { method: 'PUT', body: data }),
    delete: (id)       => request(`/corsi/${id}`, { method: 'DELETE' }),
  },

  fatture: {
    list:   ()         => request('/fatture'),
    create: (data)     => request('/fatture', { method: 'POST', body: data }),
    update: (id, data) => request(`/fatture/${id}`, { method: 'PUT', body: data }),
    delete: (id)       => request(`/fatture/${id}`, { method: 'DELETE' }),
  },

  eventi: {
    list:   ()         => request('/eventi'),
    create: (data)     => request('/eventi', { method: 'POST', body: data }),
    update: (id, data) => request(`/eventi/${id}`, { method: 'PUT', body: data }),
    delete: (id)       => request(`/eventi/${id}`, { method: 'DELETE' }),
  },

  calendar: {
    sync:        ()   => request('/calendar/sync', { method: 'POST' }),
    deleteEvent: (id) => request(`/calendar/event/${id}`, { method: 'DELETE' }),
  },
};

// Reindirizza su /auth/me correttamente (senza base /api)
api.auth.me = () =>
  fetch('/auth/me', { credentials: 'include' })
    .then(r => r.json())
    .catch(() => ({ user: null }));

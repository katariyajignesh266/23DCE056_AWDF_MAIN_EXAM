const base = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

export async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(base + path, { method, headers, signal, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.errors?.join(' ') || data.message || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}

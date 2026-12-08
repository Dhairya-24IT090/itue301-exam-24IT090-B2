// API layer: the only file that talks to the Express backend.
// Every function returns the backend's `data` payload, or throws an ApiError with the HTTP status.

// Vite exposes variables from frontend/.env that start with VITE_.
const BASE_URL = import.meta.env.VITE_API_URL;

// Custom error so pages can react to the status code (for example 401) and show the server message.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Shared fetch wrapper: adds the JSON headers, the bearer token and the error handling once.
async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};

  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // 404/500 responses may not be JSON, so a failed parse must not hide the status code.
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(payload?.message || 'Request failed. Please try again.', response.status);
  }

  return payload?.data;
}

// POST /auth/register - creates a customer account (the response has no token).
export function registerCustomer(details) {
  return request('/auth/register', { method: 'POST', body: details });
}

// POST /auth/login - returns { token, customer }.
export function loginCustomer(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}

// GET /hubs - public list used by the booking dropdown.
export function fetchHubs() {
  return request('/hubs');
}

// POST /parcels - books a parcel for the logged-in customer.
export function bookParcel(parcel, token) {
  return request('/parcels', { method: 'POST', token, body: parcel });
}

// GET /parcels/my - the logged-in customer's parcels, newest first.
export function fetchMyParcels(token) {
  return request('/parcels/my', { token });
}

// PATCH /parcels/:id/cancel - returns the updated parcel.
export function cancelParcel(parcelId, token) {
  return request(`/parcels/${parcelId}/cancel`, { method: 'PATCH', token });
}

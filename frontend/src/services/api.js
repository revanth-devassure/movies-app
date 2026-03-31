function buildQuery(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}

async function apiRequest(path, { method = "GET", token, body, isFormData = false } = {}) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!isFormData && body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message ?? "Request failed.");
  }

  return payload;
}

export const authApi = {
  login: (body) => apiRequest("/auth/login", { method: "POST", body }),
  register: (body) => apiRequest("/auth/register", { method: "POST", body }),
};

export const movieApi = {
  list: (params) => apiRequest(`/movies${buildQuery(params)}`),
  get: (movieId) => apiRequest(`/movies/${movieId}`),
  create: (token, body) =>
    apiRequest("/movies", { method: "POST", token, body, isFormData: true }),
  update: (token, movieId, body) =>
    apiRequest(`/movies/${movieId}`, { method: "PUT", token, body, isFormData: true }),
  remove: (token, movieId) => apiRequest(`/movies/${movieId}`, { method: "DELETE", token }),
};

export const theatreApi = {
  list: (token) => apiRequest("/theatres", { token }),
  create: (token, body) => apiRequest("/theatres", { method: "POST", token, body }),
};

export const showApi = {
  seatMap: (showId) => apiRequest(`/shows/${showId}/seats`),
  adminList: (token) => apiRequest("/shows/admin", { token }),
  create: (token, body) => apiRequest("/shows", { method: "POST", token, body }),
  update: (token, showId, body) =>
    apiRequest(`/shows/${showId}`, { method: "PUT", token, body }),
  remove: (token, showId) => apiRequest(`/shows/${showId}`, { method: "DELETE", token }),
};

export const bookingApi = {
  create: (token, body) => apiRequest("/bookings", { method: "POST", token, body }),
  myBookings: (token) => apiRequest("/bookings/me", { token }),
  adminList: (token, params) => apiRequest(`/bookings/admin${buildQuery(params)}`, { token }),
  cancel: (token, bookingId) =>
    apiRequest(`/bookings/admin/${bookingId}/cancel`, { method: "PATCH", token }),
};

export const adminApi = {
  dashboard: (token) => apiRequest("/admin/dashboard", { token }),
};

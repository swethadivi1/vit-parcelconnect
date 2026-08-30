const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('pc_token');
}

function getAdminToken() {
  return localStorage.getItem('pc_admin_token');
}

async function request(path, { method = 'GET', body, auth = true, asAdmin = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (asAdmin) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  } else if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed with status ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),

  // Profile
  getMe: () => request('/users/me'),
  updateMe: (payload) => request('/users/me', { method: 'PUT', body: payload }),

  // Trips
  createTrip: (payload) => request('/trips', { method: 'POST', body: payload }),
  browseTrips: () => request('/trips'),
  myTrips: () => request('/trips/mine'),
  getTrip: (id) => request(`/trips/${id}`),
  updateTrip: (id, payload) => request(`/trips/${id}`, { method: 'PUT', body: payload }),
  cancelTrip: (id) => request(`/trips/${id}`, { method: 'DELETE' }),

  // Parcel Requests
  createRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
  myOutgoingRequests: () => request('/requests/mine'),
  incomingRequests: () => request('/requests/incoming'),
  getRequest: (id) => request(`/requests/${id}`),
  acceptRequest: (id) => request(`/requests/${id}/accept`, { method: 'PATCH' }),
  rejectRequest: (id) => request(`/requests/${id}/reject`, { method: 'PATCH' }),
  updateRequestStatus: (id, delivery_status) =>
    request(`/requests/${id}/status`, { method: 'PATCH', body: { delivery_status } }),

  // Transactions / OTP
  generateOtp: (requestId) => request(`/transactions/${requestId}/generate-otp`, { method: 'POST' }),
  verifyOtp: (requestId, otp_pin) =>
    request(`/transactions/${requestId}/verify-otp`, { method: 'POST', body: { otp_pin } }),
  getTransaction: (requestId) => request(`/transactions/${requestId}`),
  transactionHistory: () => request('/transactions/history'),

  // Disputes
  raiseDispute: (payload) => request('/disputes', { method: 'POST', body: payload }),
  getDispute: (id) => request(`/disputes/${id}`),

  // Admin (separate token/session from regular users — see AdminAuthContext)
  adminLogin: (payload) => request('/admin/login', { method: 'POST', body: payload, auth: false }),
  adminUsers: () => request('/admin/users', { asAdmin: true }),
  adminTransactions: () => request('/admin/transactions', { asAdmin: true }),
  adminDisputes: () => request('/admin/disputes', { asAdmin: true }),
  resolveDispute: (id, resolution_status) =>
    request(`/disputes/${id}/resolve`, { method: 'PATCH', body: { resolution_status }, asAdmin: true }),
};

export { getToken, getAdminToken };

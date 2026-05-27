import { apiRequest, tokenStorage } from '../lib/api';

export async function register({ email, password, name }) {
  return apiRequest('/auth/register/', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password, name }),
  });
}

export async function login({ email, password }) {
  const tokens = await apiRequest('/auth/login/', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  });
  tokenStorage.setTokens(tokens);
  return tokens;
}

export async function fetchProfile() {
  return apiRequest('/auth/me/');
}

export function logout() {
  tokenStorage.clear();
}

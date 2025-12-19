import { supabase } from '../config/supabase';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` })
  };
}

export const usersApi = {
  getAllUsers: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/users`, { headers });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },

  getUserById: async (id) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/users/${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch user');
    return response.json();
  },

  getCurrentUser: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/users/me`, { headers });
    if (!response.ok) throw new Error('Failed to fetch current user');
    return response.json();
  },

  searchUsersByEmail: async (email) => {
    const headers = await getAuthHeaders();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || trimmedEmail.length < 2) {
      return [];
    }
    const url = `${API_BASE_URL}/users/search?email=${encodeURIComponent(trimmedEmail)}`;
    console.log('Searching users:', url);
    console.log('Headers:', headers);
    const response = await fetch(url, { headers });
    console.log('Search response status:', response.status);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Search error:', errorData);
      throw new Error(errorData.error || `Failed to search users: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    console.log('Search results:', data);
    return data;
  },
};


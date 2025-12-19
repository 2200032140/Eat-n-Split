import { supabase } from '../config/supabase';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` })
  };
}

export const balancesApi = {
  getUserBalances: async (userId, groupId = null) => {
    const headers = await getAuthHeaders();
    const url = groupId
      ? `${API_BASE_URL}/balances/users/${userId}?groupId=${groupId}`
      : `${API_BASE_URL}/balances/users/${userId}`;
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error('Failed to fetch user balances');
    return response.json();
  },

  getGroupBalances: async (groupId) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/balances/groups/${groupId}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch group balances');
    return response.json();
  },

  getSimplifiedBalances: async (groupId) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/balances/groups/${groupId}/simplified`, { headers });
    if (!response.ok) throw new Error('Failed to fetch simplified balances');
    return response.json();
  },

  settleBalance: async (fromUserId, toUserId, groupId = null) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/balances/settle`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ fromUserId, toUserId, groupId }),
    });
    if (!response.ok) throw new Error('Failed to settle balance');
    return response.json();
  },
};


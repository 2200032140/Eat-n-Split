import { supabase } from '../config/supabase';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` })
  };
}

export const groupsApi = {
  getAllGroups: async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/groups`, { headers });
    if (!response.ok) throw new Error('Failed to fetch groups');
    return response.json();
  },

  getGroupById: async (id) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/groups/${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch group');
    return response.json();
  },

  createGroup: async (groupData) => {
    const headers = await getAuthHeaders();
    console.log('Creating group:', groupData);
    console.log('Headers:', headers);
    const response = await fetch(`${API_BASE_URL}/groups`, {
      method: 'POST',
      headers,
      body: JSON.stringify(groupData),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Group creation error:', errorData);
      throw new Error(errorData.error || 'Failed to create group');
    }
    return response.json();
  },

  updateGroupMembers: async (groupId, members) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/members`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ members }),
    });
    if (!response.ok) throw new Error('Failed to update group members');
    return response.json();
  },

  deleteGroup: async (groupId) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete group');
    return response.json();
  },
};


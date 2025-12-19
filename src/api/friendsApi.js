const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const friendsApi = {
  // Get all friends
  getAllFriends: async () => {
    const response = await fetch(`${API_BASE_URL}/friends`);
    if (!response.ok) {
      throw new Error('Failed to fetch friends');
    }
    return response.json();
  },

  // Get a single friend by ID
  getFriendById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/friends/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch friend');
    }
    return response.json();
  },

  // Create a new friend
  createFriend: async (friendData) => {
    const response = await fetch(`${API_BASE_URL}/friends`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(friendData),
    });
    if (!response.ok) {
      throw new Error('Failed to create friend');
    }
    return response.json();
  },

  // Update friend balance
  updateFriendBalance: async (id, balanceChange) => {
    const response = await fetch(`${API_BASE_URL}/friends/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ balance: balanceChange }),
    });
    if (!response.ok) {
      throw new Error('Failed to update friend balance');
    }
    return response.json();
  },

  // Delete a friend
  deleteFriend: async (id) => {
    const response = await fetch(`${API_BASE_URL}/friends/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete friend');
    }
    return response.json();
  },
};


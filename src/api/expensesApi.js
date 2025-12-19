import { supabase } from '../config/supabase';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` })
  };
}

export const expensesApi = {
  getAllExpenses: async (groupId = null) => {
    const headers = await getAuthHeaders();
    const url = groupId 
      ? `${API_BASE_URL}/expenses?groupId=${groupId}`
      : `${API_BASE_URL}/expenses`;
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error('Failed to fetch expenses');
    return response.json();
  },

  getExpenseById: async (id) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/expenses/${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch expense');
    return response.json();
  },

  createExpense: async (expenseData) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      method: 'POST',
      headers,
      body: JSON.stringify(expenseData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create expense');
    }
    return response.json();
  },

  deleteExpense: async (expenseId) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete expense');
    return response.json();
  },
};


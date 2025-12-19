const supabase = require('../config/supabase');
const User = require('../models/User');

async function getAllUsers() {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map(u => new User({ ...u, createdAt: u.created_at }));
}

async function getUserById(id) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return new User({ ...data, createdAt: data.created_at });
}

async function getUserByEmail(email) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase())
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return new User({ ...data, createdAt: data.created_at });
}

async function searchUsersByEmail(searchTerm) {
  // Trim the search term
  const trimmedSearch = searchTerm.trim();
  
  if (!trimmedSearch || trimmedSearch.length < 2) {
    return [];
  }

  console.log(`Searching for: "${trimmedSearch}"`);

  // Try multiple search approaches
  let data = null;
  let error = null;

  // Approach 1: Search email with ilike
  const emailSearch = trimmedSearch.toLowerCase();
  let query = supabase
    .from('users')
    .select('id, name, email')
    .ilike('email', `%${emailSearch}%`)
    .limit(10);

  const result = await query;
  data = result.data;
  error = result.error;

  // If no results, try searching by name as well
  if (!error && (!data || data.length === 0)) {
    const nameResult = await supabase
      .from('users')
      .select('id, name, email')
      .ilike('name', `%${trimmedSearch}%`)
      .limit(10);
    
    if (!nameResult.error && nameResult.data && nameResult.data.length > 0) {
      // Merge results, avoiding duplicates
      const existingIds = new Set((data || []).map(u => u.id));
      const newUsers = nameResult.data.filter(u => !existingIds.has(u.id));
      data = [...(data || []), ...newUsers];
    }
  }

  if (error) {
    console.error('Search error:', error);
    throw error;
  }
  
  if (!data || data.length === 0) {
    console.log(`No users found matching "${trimmedSearch}"`);
    console.log('Tip: Make sure users have signed up and have profiles in public.users table');
  } else {
    console.log(`Found ${data.length} users matching "${trimmedSearch}"`);
  }
  
  return (data || []).map(u => ({
    id: u.id,
    name: u.name || u.email || 'No name',
    email: u.email
  }));
}

async function createUser(userData) {
  // User creation is handled by Supabase trigger on auth signup
  // This function is kept for backward compatibility but should use auth.users
  const { data, error } = await supabase
    .from('users')
    .insert({
      name: userData.name,
      email: userData.email?.toLowerCase() || null
    })
    .select()
    .single();

  if (error) throw error;
  return new User({ ...data, createdAt: data.created_at });
}

module.exports = {
  getAllUsers,
  getUserById,
  getUserByEmail,
  searchUsersByEmail,
  createUser
};

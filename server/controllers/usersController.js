const usersService = require('../services/usersService');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await usersService.getAllUsers();
    res.json(users.map(u => u.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await usersService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.searchUsersByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || email.trim().length < 2) {
      return res.json([]);
    }
    
    console.log(`Searching for users with email/name containing: "${email}"`);
    const users = await usersService.searchUsersByEmail(email);
    console.log(`Found ${users.length} users`);
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await usersService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


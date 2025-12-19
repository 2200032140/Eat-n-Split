const friendsService = require('../services/friendsService');

// Get all friends
exports.getAllFriends = async (req, res) => {
  try {
    const friends = await friendsService.getAllFriends();
    res.json(friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get a single friend by ID
exports.getFriendById = async (req, res) => {
  try {
    const friend = await friendsService.getFriendById(req.params.id);
    if (!friend) {
      return res.status(404).json({ error: 'Friend not found' });
    }
    res.json(friend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new friend
exports.createFriend = async (req, res) => {
  try {
    const { name, image, balance } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const newFriend = await friendsService.createFriend({
      name,
      image: image || 'zoro1.jpg',
      balance: balance || 0
    });

    res.status(201).json(newFriend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update friend balance (balanceChange is added to current balance)
exports.updateFriendBalance = async (req, res) => {
  try {
    const { id } = req.params;
    const { balance: balanceChange } = req.body;

    if (typeof balanceChange !== 'number') {
      return res.status(400).json({ error: 'Balance change must be a number' });
    }

    const updatedFriend = await friendsService.updateFriendBalance(id, balanceChange);
    
    if (!updatedFriend) {
      return res.status(404).json({ error: 'Friend not found' });
    }

    res.json(updatedFriend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete a friend
exports.deleteFriend = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await friendsService.deleteFriend(id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Friend not found' });
    }

    res.json({ message: 'Friend deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


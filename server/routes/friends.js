const express = require('express');
const router = express.Router();
const friendsController = require('../controllers/friendsController');

// GET all friends
router.get('/', friendsController.getAllFriends);

// GET a single friend by ID
router.get('/:id', friendsController.getFriendById);

// POST create a new friend
router.post('/', friendsController.createFriend);

// PUT update a friend's balance
router.put('/:id', friendsController.updateFriendBalance);

// DELETE a friend
router.delete('/:id', friendsController.deleteFriend);

module.exports = router;


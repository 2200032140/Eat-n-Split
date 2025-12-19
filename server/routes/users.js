const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { authenticateUser } = require('../middleware/auth');

router.get('/', usersController.getAllUsers);
router.get('/search', usersController.searchUsersByEmail);
router.get('/me', authenticateUser, usersController.getCurrentUser);
router.get('/:id', usersController.getUserById);

module.exports = router;

const express = require('express');
const router = express.Router();
const groupsController = require('../controllers/groupsController');
const { authenticateUser } = require('../middleware/auth');

// All group routes require authentication
router.use(authenticateUser);

router.get('/', groupsController.getAllGroups);
router.get('/:id', groupsController.getGroupById);
router.post('/', groupsController.createGroup);
router.put('/:id/members', groupsController.updateGroupMembers);
router.delete('/:id', groupsController.deleteGroup);

module.exports = router;


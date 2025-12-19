const express = require('express');
const router = express.Router();
const balancesController = require('../controllers/balancesController');
const { authenticateUser } = require('../middleware/auth');

// All balance routes require authentication
router.use(authenticateUser);

router.get('/users/:userId', balancesController.getUserBalances);
router.get('/groups/:groupId', balancesController.getGroupBalances);
router.get('/groups/:groupId/simplified', balancesController.getSimplifiedBalances);
router.post('/settle', balancesController.settleBalance);

module.exports = router;


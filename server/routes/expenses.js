const express = require('express');
const router = express.Router();
const expensesController = require('../controllers/expensesController');
const { authenticateUser } = require('../middleware/auth');

// All expense routes require authentication
router.use(authenticateUser);

router.get('/', expensesController.getAllExpenses);
router.get('/:id', expensesController.getExpenseById);
router.post('/', expensesController.createExpense);
router.delete('/:id', expensesController.deleteExpense);

module.exports = router;


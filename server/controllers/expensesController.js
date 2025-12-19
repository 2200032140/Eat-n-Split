const expensesService = require('../services/expensesService');

exports.getAllExpenses = async (req, res) => {
  try {
    const filters = {};
    if (req.query.groupId) {
      filters.groupId = req.query.groupId;
    }
    const expenses = await expensesService.getAllExpenses(filters);
    res.json(expenses.map(e => e.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getExpenseById = async (req, res) => {
  try {
    const expense = await expensesService.getExpenseById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json(expense.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createExpense = async (req, res) => {
  try {
    const { groupId, description, amount, paidBy, splitType, splitDetails } = req.body;
    
    if (!groupId || !description || !amount || !paidBy || !splitType) {
      return res.status(400).json({ 
        error: 'groupId, description, amount, paidBy, and splitType are required' 
      });
    }

    if (!['equal', 'exact', 'percentage'].includes(splitType)) {
      return res.status(400).json({ 
        error: 'splitType must be one of: equal, exact, percentage' 
      });
    }

    const expense = await expensesService.createExpense({
      groupId,
      description,
      amount: parseFloat(amount),
      paidBy,
      splitType,
      splitDetails: splitDetails || {}
    });
    res.status(201).json(expense.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await expensesService.deleteExpense(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


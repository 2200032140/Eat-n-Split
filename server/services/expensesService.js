const supabase = require('../config/supabase');
const Expense = require('../models/Expense');
const balanceService = require('./balanceService');

async function getAllExpenses(filters = {}) {
  let query = supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters.groupId) {
    query = query.eq('group_id', filters.groupId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data.map(e => new Expense({
    ...e,
    createdAt: e.created_at
  }));
}

async function getExpenseById(id) {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return new Expense({
    ...data,
    createdAt: data.created_at
  });
}

function calculateSplitAmounts(amount, splitType, splitDetails, groupMembers) {
  let splitAmounts = {};
  
  if (splitType === 'equal') {
    const sharePerPerson = amount / groupMembers.length;
    groupMembers.forEach(memberId => {
      splitAmounts[memberId] = Math.round((sharePerPerson + Number.EPSILON) * 100) / 100;
    });
  } else if (splitType === 'exact') {
    // Validate that sum equals total
    const total = Object.values(splitDetails).reduce((sum, val) => sum + val, 0);
    if (Math.abs(total - amount) > 0.01) {
      throw new Error(`Exact split amounts (${total}) must equal expense amount (${amount})`);
    }
    splitAmounts = { ...splitDetails };
  } else if (splitType === 'percentage') {
    // Validate that percentages sum to 100
    const totalPercentage = Object.values(splitDetails).reduce((sum, val) => sum + val, 0);
    if (Math.abs(totalPercentage - 100) > 0.01) {
      throw new Error(`Percentages must sum to 100 (got ${totalPercentage})`);
    }
    Object.keys(splitDetails).forEach(userId => {
      splitAmounts[userId] = Math.round((amount * splitDetails[userId] / 100 + Number.EPSILON) * 100) / 100;
    });
  }
  
  return splitAmounts;
}

async function createExpense(expenseData) {
  // Verify group exists and user is a member
  const { data: memberCheck, error: memberError } = await supabase
    .from('group_members')
    .select('group_id')
    .eq('group_id', expenseData.groupId)
    .eq('user_id', expenseData.paidBy)
    .single();

  if (memberError || !memberCheck) {
    throw new Error('Person who paid must be a member of the group');
  }

  // Get group members
  const { data: membersData, error: membersError } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', expenseData.groupId);

  if (membersError) throw membersError;
  const groupMembers = membersData.map(m => m.user_id);

  // Calculate split amounts
  const splitAmounts = calculateSplitAmounts(
    expenseData.amount,
    expenseData.splitType,
    expenseData.splitDetails || {},
    groupMembers
  );

  // Create expense
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .insert({
      group_id: expenseData.groupId,
      description: expenseData.description,
      amount: expenseData.amount,
      paid_by: expenseData.paidBy,
      split_type: expenseData.splitType,
      split_details: splitAmounts
    })
    .select()
    .single();

  if (expenseError) throw expenseError;

  // Update balances
  await balanceService.updateBalancesFromExpense({
    ...expense,
    splitDetails: splitAmounts
  });

  return new Expense({
    ...expense,
    splitDetails: splitAmounts,
    createdAt: expense.created_at
  });
}

async function deleteExpense(expenseId, userId) {
  // Verify user created the expense
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('*')
    .eq('id', expenseId)
    .single();

  if (expenseError) {
    if (expenseError.code === 'PGRST116') return null;
    throw expenseError;
  }

  if (expense.paid_by !== userId) {
    throw new Error('Only the person who paid can delete the expense');
  }

  // Delete expense
  const { error: deleteError } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId);

  if (deleteError) throw deleteError;

  // Recalculate balances for the group
  await balanceService.recalculateGroupBalances(expense.group_id);

  return true;
}

module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  deleteExpense
};

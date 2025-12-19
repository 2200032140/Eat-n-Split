const supabase = require('../config/supabase');
const Balance = require('../models/Balance');

// Update balances when an expense is added
async function updateBalancesFromExpense(expense) {
  const paidBy = expense.paid_by;
  const splitDetails = expense.split_details || expense.splitDetails;
  const groupId = expense.group_id;

  // For each person who owes a share
  for (const [userId, amountOwed] of Object.entries(splitDetails)) {
    if (userId === paidBy) continue; // Person who paid doesn't owe themselves

    // Check if balance already exists
    const { data: existingBalance, error: checkError } = await supabase
      .from('balances')
      .select('*')
      .eq('from_user', userId)
      .eq('to_user', paidBy)
      .eq('group_id', groupId)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') throw checkError;

    if (existingBalance) {
      // Update existing balance
      const { error: updateError } = await supabase
        .from('balances')
        .update({
          amount: parseFloat(existingBalance.amount) + parseFloat(amountOwed),
          updated_at: new Date().toISOString()
        })
        .eq('id', existingBalance.id);

      if (updateError) throw updateError;
    } else {
      // Check if reverse balance exists
      const { data: reverseBalance, error: reverseError } = await supabase
        .from('balances')
        .select('*')
        .eq('from_user', paidBy)
        .eq('to_user', userId)
        .eq('group_id', groupId)
        .maybeSingle();

      if (reverseError && reverseError.code !== 'PGRST116') throw reverseError;

      if (reverseBalance) {
        // Net the balances
        const netAmount = parseFloat(amountOwed) - parseFloat(reverseBalance.amount);
        if (netAmount > 0.01) {
          // Update reverse balance to point the other way
          const { error: updateError } = await supabase
            .from('balances')
            .update({
              from_user: userId,
              to_user: paidBy,
              amount: netAmount,
              updated_at: new Date().toISOString()
            })
            .eq('id', reverseBalance.id);

          if (updateError) throw updateError;
        } else if (netAmount < -0.01) {
          // Update reverse balance amount
          const { error: updateError } = await supabase
            .from('balances')
            .update({
              amount: Math.abs(netAmount),
              updated_at: new Date().toISOString()
            })
            .eq('id', reverseBalance.id);

          if (updateError) throw updateError;
        } else {
          // Amounts cancel out, delete balance
          const { error: deleteError } = await supabase
            .from('balances')
            .delete()
            .eq('id', reverseBalance.id);

          if (deleteError) throw deleteError;
        }
      } else {
        // Create new balance
        const { error: insertError } = await supabase
          .from('balances')
          .insert({
            from_user: userId,
            to_user: paidBy,
            amount: parseFloat(amountOwed),
            group_id: groupId
          });

        if (insertError) throw insertError;
      }
    }
  }
}

// Recalculate all balances for a group
async function recalculateGroupBalances(groupId) {
  // Remove all balances for this group
  const { error: deleteError } = await supabase
    .from('balances')
    .delete()
    .eq('group_id', groupId);

  if (deleteError) throw deleteError;

  // Get all expenses for the group
  const { data: expenses, error: expensesError } = await supabase
    .from('expenses')
    .select('*')
    .eq('group_id', groupId);

  if (expensesError) throw expensesError;

  // Recalculate from expenses
  for (const expense of expenses) {
    await updateBalancesFromExpense(expense);
  }
}

// Get balances for a user
async function getUserBalances(userId, groupId = null) {
  let query = supabase
    .from('balances')
    .select('*')
    .or(`from_user.eq.${userId},to_user.eq.${userId}`);

  if (groupId) {
    query = query.eq('group_id', groupId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data.map(b => new Balance({
    ...b,
    createdAt: b.created_at,
    updatedAt: b.updated_at
  }));
}

// Get balances for a group
async function getGroupBalances(groupId) {
  const { data, error } = await supabase
    .from('balances')
    .select('*')
    .eq('group_id', groupId);

  if (error) throw error;

  return data.map(b => new Balance({
    ...b,
    createdAt: b.created_at,
    updatedAt: b.updated_at
  }));
}

// Get simplified balances (minimize transactions)
function simplifyBalances(balances) {
  // Calculate net balance for each user
  const netBalances = {};
  
  balances.forEach(balance => {
    const fromUser = balance.from_user || balance.fromUser;
    const toUser = balance.to_user || balance.toUser;
    const amount = parseFloat(balance.amount);

    netBalances[fromUser] = (netBalances[fromUser] || 0) - amount;
    netBalances[toUser] = (netBalances[toUser] || 0) + amount;
  });

  // Separate creditors (positive) and debtors (negative)
  const creditors = [];
  const debtors = [];

  Object.keys(netBalances).forEach(userId => {
    const net = netBalances[userId];
    if (net > 0.01) {
      creditors.push({ userId, amount: net });
    } else if (net < -0.01) {
      debtors.push({ userId, amount: Math.abs(net) });
    }
  });

  // Sort by amount (largest first)
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  // Greedy matching
  const simplified = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];

    const amount = Math.min(creditor.amount, debtor.amount);
    simplified.push({
      fromUser: debtor.userId,
      toUser: creditor.userId,
      amount: Math.round((amount + Number.EPSILON) * 100) / 100
    });

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount < 0.01) creditorIndex++;
    if (debtor.amount < 0.01) debtorIndex++;
  }

  return simplified;
}

// Settle a balance between two users
async function settleBalance(fromUserId, toUserId, groupId = null) {
  let query = supabase
    .from('balances')
    .delete()
    .eq('from_user', fromUserId)
    .eq('to_user', toUserId);

  if (groupId) {
    query = query.eq('group_id', groupId);
  }

  const { error } = await query;

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return true;
}

module.exports = {
  updateBalancesFromExpense,
  recalculateGroupBalances,
  getUserBalances,
  getGroupBalances,
  simplifyBalances,
  settleBalance
};

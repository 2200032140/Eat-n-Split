const balanceService = require('../services/balanceService');
const { readUsers } = require('../services/dataService');

exports.getUserBalances = async (req, res) => {
  try {
    const { userId } = req.params;
    const { groupId } = req.query;
    const balances = await balanceService.getUserBalances(userId, groupId);
    res.json(balances.map(b => b.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGroupBalances = async (req, res) => {
  try {
    const { groupId } = req.params;
    const balances = await balanceService.getGroupBalances(groupId);
    res.json(balances.map(b => b.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSimplifiedBalances = async (req, res) => {
  try {
    const { groupId } = req.params;
    const balances = await balanceService.getGroupBalances(groupId);
    const simplified = balanceService.simplifyBalances(balances.map(b => b.toJSON()));
    
    // Enrich with user names
    const users = await readUsers();
    const userMap = {};
    users.forEach(u => { userMap[u.id] = u.name; });
    
    const enriched = simplified.map(b => ({
      ...b,
      fromUserName: userMap[b.fromUser] || b.fromUser,
      toUserName: userMap[b.toUser] || b.toUser
    }));
    
    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.settleBalance = async (req, res) => {
  try {
    const { fromUserId, toUserId, groupId } = req.body;
    
    if (!fromUserId || !toUserId) {
      return res.status(400).json({ error: 'fromUserId and toUserId are required' });
    }

    const settled = await balanceService.settleBalance(fromUserId, toUserId, groupId);
    if (!settled) {
      return res.status(404).json({ error: 'Balance not found' });
    }
    res.json({ message: 'Balance settled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


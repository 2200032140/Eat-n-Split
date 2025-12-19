const groupsService = require('../services/groupsService');

exports.getAllGroups = async (req, res) => {
  try {
    const groups = await groupsService.getAllGroups(req.user.id);
    res.json(groups.map(g => g.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGroupById = async (req, res) => {
  try {
    const group = await groupsService.getGroupById(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const group = await groupsService.createGroup({
      name,
      description,
      createdBy: req.user.id,
      members: members || [req.user.id] // Include creator
    });
    res.status(201).json(group.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateGroupMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const { members } = req.body;

    if (!Array.isArray(members)) {
      return res.status(400).json({ error: 'Members must be an array' });
    }

    const group = await groupsService.updateGroupMembers(id, members, req.user.id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await groupsService.deleteGroup(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


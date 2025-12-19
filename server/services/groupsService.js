const supabase = require('../config/supabase');
const Group = require('../models/Group');

async function getAllGroups(userId) {
  // Get groups where user is a member
  const { data, error } = await supabase
    .from('group_members')
    .select(`
      group_id,
      groups (
        id,
        name,
        description,
        created_by,
        created_at
      )
    `)
    .eq('user_id', userId);

  if (error) throw error;

  // Get members for each group
  const groupsWithMembers = await Promise.all(
    data.map(async (item) => {
      const group = item.groups;
      const { data: members } = await supabase
        .from('group_members')
        .select('user_id')
        .eq('group_id', group.id);

      return new Group({
        ...group,
        members: members.map(m => m.user_id),
        createdAt: group.created_at
      });
    })
  );

  return groupsWithMembers;
}

async function getGroupById(id, userId) {
  // Verify user is a member
  const { data: memberCheck, error: memberError } = await supabase
    .from('group_members')
    .select('group_id')
    .eq('group_id', id)
    .eq('user_id', userId)
    .single();

  if (memberError || !memberCheck) {
    return null;
  }

  const { data: group, error } = await supabase
    .from('groups')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  // Get members
  const { data: members } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', id);

  return new Group({
    ...group,
    members: members.map(m => m.user_id),
    createdAt: group.created_at
  });
}

async function createGroup(groupData) {
  const { data: group, error: groupError } = await supabase
    .from('groups')
    .insert({
      name: groupData.name,
      description: groupData.description || null,
      created_by: groupData.createdBy
    })
    .select()
    .single();

  if (groupError) throw groupError;

  // Add members
  const membersToAdd = groupData.members || [];
  if (membersToAdd.length > 0) {
    const { error: membersError } = await supabase
      .from('group_members')
      .insert(
        membersToAdd.map(userId => ({
          group_id: group.id,
          user_id: userId
        }))
      );

    if (membersError) throw membersError;
  }

  // Fetch the created group with members
  const { data: members } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', group.id);

  return new Group({
    ...group,
    members: members.map(m => m.user_id),
    createdAt: group.created_at
  });
}

async function updateGroupMembers(groupId, members, userId) {
  // Verify user is the creator
  const { data: group, error: groupError } = await supabase
    .from('groups')
    .select('created_by')
    .eq('id', groupId)
    .single();

  if (groupError || group.created_by !== userId) {
    throw new Error('Only group creator can update members');
  }

  // Remove all existing members
  const { error: deleteError } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId);

  if (deleteError) throw deleteError;

  // Add new members
  if (members.length > 0) {
    const { error: insertError } = await supabase
      .from('group_members')
      .insert(
        members.map(memberId => ({
          group_id: groupId,
          user_id: memberId
        }))
      );

    if (insertError) throw insertError;
  }

  // Fetch updated group
  return await getGroupById(groupId, userId);
}

async function deleteGroup(groupId, userId) {
  // Verify user is the creator
  const { data: group, error: groupError } = await supabase
    .from('groups')
    .select('created_by')
    .eq('id', groupId)
    .single();

  if (groupError || group.created_by !== userId) {
    return null;
  }

  // Delete group (cascade will handle members, expenses, balances)
  const { error } = await supabase
    .from('groups')
    .delete()
    .eq('id', groupId);

  if (error) throw error;
  return true;
}

module.exports = {
  getAllGroups,
  getGroupById,
  createGroup,
  updateGroupMembers,
  deleteGroup
};

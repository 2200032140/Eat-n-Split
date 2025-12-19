const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '../data/friends.json');

// Ensure data directory exists
async function ensureDataDirectory() {
  const dataDir = path.dirname(DATA_FILE);
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

// Read friends from file
async function readFriends() {
  try {
    await ensureDataDirectory();
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return initial data
    if (error.code === 'ENOENT') {
      const initialData = [
        {
          id: "499476",
          name: "Likhit",
          image: "https://media.licdn.com/dms/image/v2/D4D35AQFxNZNyP8T4gg/profile-framedphoto-shrink_800_800/profile-framedphoto-shrink_800_800/0/1715835432690?e=1726246800&v=beta&t=ossZxKCc3zxyrnvxo8QaWOc7UqnpYrB44Tq0wkMY2ik",
          balance: 200,
        },
        {
          id: "118836",
          name: "Hafeez",
          image: "hafeez.jpg",
          balance: -4700,
        },
        {
          id: "933372",
          name: "Charan",
          image: "https://media.licdn.com/dms/image/v2/D5603AQHfuNZlypo0mg/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1706882562560?e=1730937600&v=beta&t=QfRJ-gHqa572jrqgRqdpaqgvlmtsRFwSs1UA-n13MRQ",
          balance: 0,
        },
      ];
      await writeFriends(initialData);
      return initialData;
    }
    throw error;
  }
}

// Write friends to file
async function writeFriends(friends) {
  await ensureDataDirectory();
  await fs.writeFile(DATA_FILE, JSON.stringify(friends, null, 2), 'utf8');
}

// Get all friends
async function getAllFriends() {
  return await readFriends();
}

// Get friend by ID
async function getFriendById(id) {
  const friends = await readFriends();
  return friends.find(friend => friend.id === id);
}

// Create a new friend
async function createFriend(friendData) {
  const friends = await readFriends();
  const newFriend = {
    id: uuidv4(),
    ...friendData
  };
  friends.push(newFriend);
  await writeFriends(friends);
  return newFriend;
}

// Update friend balance
async function updateFriendBalance(id, balanceChange) {
  const friends = await readFriends();
  const friendIndex = friends.findIndex(friend => friend.id === id);
  
  if (friendIndex === -1) {
    return null;
  }

  friends[friendIndex].balance += balanceChange;
  await writeFriends(friends);
  return friends[friendIndex];
}

// Delete a friend
async function deleteFriend(id) {
  const friends = await readFriends();
  const friendIndex = friends.findIndex(friend => friend.id === id);
  
  if (friendIndex === -1) {
    return null;
  }

  friends.splice(friendIndex, 1);
  await writeFriends(friends);
  return true;
}

module.exports = {
  getAllFriends,
  getFriendById,
  createFriend,
  updateFriendBalance,
  deleteFriend
};


const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const GROUPS_FILE = path.join(DATA_DIR, 'groups.json');
const EXPENSES_FILE = path.join(DATA_DIR, 'expenses.json');
const BALANCES_FILE = path.join(DATA_DIR, 'balances.json');

// Ensure data directory exists
async function ensureDataDirectory() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Generic read function
async function readFile(filePath, defaultValue = []) {
  try {
    await ensureDataDirectory();
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeFile(filePath, defaultValue);
      return defaultValue;
    }
    throw error;
  }
}

// Generic write function
async function writeFile(filePath, data) {
  await ensureDataDirectory();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Users
async function readUsers() {
  return await readFile(USERS_FILE, []);
}

async function writeUsers(users) {
  await writeFile(USERS_FILE, users);
}

// Groups
async function readGroups() {
  return await readFile(GROUPS_FILE, []);
}

async function writeGroups(groups) {
  await writeFile(GROUPS_FILE, groups);
}

// Expenses
async function readExpenses() {
  return await readFile(EXPENSES_FILE, []);
}

async function writeExpenses(expenses) {
  await writeFile(EXPENSES_FILE, expenses);
}

// Balances
async function readBalances() {
  return await readFile(BALANCES_FILE, []);
}

async function writeBalances(balances) {
  await writeFile(BALANCES_FILE, balances);
}

module.exports = {
  readUsers,
  writeUsers,
  readGroups,
  writeGroups,
  readExpenses,
  writeExpenses,
  readBalances,
  writeBalances
};


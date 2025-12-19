# Expense Sharing Application - Design Document

## System Overview

A simplified expense sharing application that allows users to create groups, add shared expenses with different split types, track balances, and settle dues.

## Core Features

1. **User Management** - Create and manage users
2. **Group Management** - Create groups and add members
3. **Expense Management** - Add expenses with multiple split types
4. **Balance Tracking** - Track who owes whom with simplified balances
5. **Settle Dues** - Mark debts as settled

## Data Models

### User
```javascript
{
  id: string (UUID),
  name: string,
  email: string (optional),
  createdAt: timestamp
}
```

### Group
```javascript
{
  id: string (UUID),
  name: string,
  description: string (optional),
  members: [userId], // Array of user IDs
  createdBy: userId,
  createdAt: timestamp
}
```

### Expense
```javascript
{
  id: string (UUID),
  groupId: string,
  description: string,
  amount: number,
  paidBy: userId, // Who paid for this expense
  splitType: 'equal' | 'exact' | 'percentage',
  splitDetails: {
    // For 'equal': { userId: shareAmount }
    // For 'exact': { userId: exactAmount }
    // For 'percentage': { userId: percentage }
  },
  createdAt: timestamp
}
```

### Balance
```javascript
{
  id: string (UUID),
  fromUser: userId, // Who owes
  toUser: userId,   // Who is owed
  amount: number,   // Positive amount
  groupId: string (optional), // If balance is group-specific
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## API Endpoints

### Users
- `POST /api/users` - Create a new user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID

### Groups
- `POST /api/groups` - Create a new group
- `GET /api/groups` - Get all groups
- `GET /api/groups/:id` - Get group by ID
- `PUT /api/groups/:id/members` - Add/remove members
- `DELETE /api/groups/:id` - Delete a group

### Expenses
- `POST /api/expenses` - Create a new expense
- `GET /api/expenses` - Get all expenses (with filters)
- `GET /api/expenses/:id` - Get expense by ID
- `GET /api/groups/:groupId/expenses` - Get expenses for a group
- `DELETE /api/expenses/:id` - Delete an expense

### Balances
- `GET /api/users/:userId/balances` - Get all balances for a user
- `GET /api/groups/:groupId/balances` - Get balances for a group
- `POST /api/balances/settle` - Settle a balance between two users

## Balance Simplification Algorithm

To minimize the number of transactions, we use a greedy algorithm:

1. Calculate net balance for each user (total owed - total owes)
2. Find users with positive net (creditors) and negative net (debtors)
3. Match creditors with debtors to minimize transactions
4. Use a greedy approach: largest creditor pays largest debtor first

Example:
- A owes B: 100
- B owes C: 100
- Simplifies to: A owes C: 100

## Split Types

### 1. Equal Split
All members split the expense equally.
```javascript
{
  splitType: 'equal',
  splitDetails: {} // Empty, calculated automatically
}
```

### 2. Exact Amount Split
Each member pays a specific amount.
```javascript
{
  splitType: 'exact',
  splitDetails: {
    userId1: 50,
    userId2: 30,
    userId3: 20
  }
}
```

### 3. Percentage Split
Each member pays a percentage of the total.
```javascript
{
  splitType: 'percentage',
  splitDetails: {
    userId1: 50,  // 50%
    userId2: 30,  // 30%
    userId3: 20   // 20%
  }
}
```

## Implementation Notes

- Data storage: JSON file-based (can be upgraded to database)
- Balance calculation: Recalculated on every expense add/delete
- Balance simplification: Calculated on-demand when viewing balances
- Transaction history: Maintained through expenses


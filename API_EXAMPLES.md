# API Usage Examples

This document provides examples of how to use the Expense Sharing API.

## Setup

1. Start the backend server:
   ```bash
   npm run server:dev
   ```

2. The API will be available at `http://localhost:5000/api`

## Example Workflow

### 1. Create Users

```bash
# Create User 1
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com"}'

# Create User 2
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Bob", "email": "bob@example.com"}'

# Create User 3
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Charlie", "email": "charlie@example.com"}'
```

### 2. Create a Group

```bash
curl -X POST http://localhost:5000/api/groups \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Roommates",
    "description": "Shared expenses for apartment",
    "createdBy": "USER_ID_1",
    "members": ["USER_ID_1", "USER_ID_2", "USER_ID_3"]
  }'
```

### 3. Add Expenses

#### Equal Split
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "groupId": "GROUP_ID",
    "description": "Groceries",
    "amount": 3000,
    "paidBy": "USER_ID_1",
    "splitType": "equal",
    "splitDetails": {}
  }'
```

#### Exact Amount Split
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "groupId": "GROUP_ID",
    "description": "Dinner",
    "amount": 1500,
    "paidBy": "USER_ID_2",
    "splitType": "exact",
    "splitDetails": {
      "USER_ID_1": 500,
      "USER_ID_2": 600,
      "USER_ID_3": 400
    }
  }'
```

#### Percentage Split
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "groupId": "GROUP_ID",
    "description": "Utilities",
    "amount": 2000,
    "paidBy": "USER_ID_3",
    "splitType": "percentage",
    "splitDetails": {
      "USER_ID_1": 40,
      "USER_ID_2": 35,
      "USER_ID_3": 25
    }
  }'
```

### 4. View Balances

#### Get Group Balances
```bash
curl http://localhost:5000/api/balances/groups/GROUP_ID
```

#### Get Simplified Balances
```bash
curl http://localhost:5000/api/balances/groups/GROUP_ID/simplified
```

#### Get User Balances
```bash
curl http://localhost:5000/api/balances/users/USER_ID
```

### 5. Settle a Balance

```bash
curl -X POST http://localhost:5000/api/balances/settle \
  -H "Content-Type: application/json" \
  -d '{
    "fromUserId": "USER_ID_1",
    "toUserId": "USER_ID_2",
    "groupId": "GROUP_ID"
  }'
```

## JavaScript/React Examples

### Fetch Users
```javascript
const users = await fetch('http://localhost:5000/api/users')
  .then(res => res.json());
```

### Create Expense
```javascript
const expense = await fetch('http://localhost:5000/api/expenses', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    groupId: 'GROUP_ID',
    description: 'Lunch',
    amount: 500,
    paidBy: 'USER_ID',
    splitType: 'equal',
    splitDetails: {}
  })
}).then(res => res.json());
```

### Get Simplified Balances
```javascript
const simplified = await fetch(
  `http://localhost:5000/api/balances/groups/${groupId}/simplified`
).then(res => res.json());
```

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Server Error

Error responses include a message:
```json
{
  "error": "Group not found"
}
```


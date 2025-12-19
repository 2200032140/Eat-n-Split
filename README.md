# Eat-n-Split - Full Stack Expense Sharing Application

A comprehensive expense sharing application similar to Splitwise, built with React frontend and Node.js/Express backend. Create groups, add expenses with multiple split types, track balances, and settle dues!

## Features

### Core Functionality
- ✅ **Authentication** - Secure sign up/sign in with Supabase Auth
- ✅ **User Management** - Automatic user profile creation
- ✅ **Group Management** - Create groups and add members by email search
- ✅ **Email Search** - Search and add users to groups by email address
- ✅ **Expense Management** - Add expenses with multiple split types:
  - Equal split
  - Exact amount split
  - Percentage split
- ✅ **Balance Tracking** - Track who owes whom
- ✅ **Balance Simplification** - Minimize transactions using greedy algorithm
- ✅ **Settle Dues** - Mark debts as settled
- ✅ **Persistent Data Storage** - Supabase PostgreSQL database
- ✅ **RESTful API Backend** - Well-structured API endpoints with authentication
- ✅ **Modern React Frontend** - Clean and intuitive UI

## Tech Stack

### Frontend
- React 18
- CSS3

### Backend
- Node.js
- Express.js
- JSON file-based storage (easily upgradeable to database)

## Project Structure

```
eat-n-split-main/
├── src/                    # React frontend source
│   ├── api/               # API service layer
│   ├── App.js             # Main React component
│   └── index.js           # React entry point
├── server/                # Express backend
│   ├── controllers/       # Request handlers
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── data/              # JSON data storage (auto-created)
│   └── server.js          # Express server entry point
└── public/                # Static assets
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A Supabase account (sign up at https://supabase.com)

### Supabase Setup

**Important:** This application uses Supabase for database and authentication. You must set up Supabase before running the application.

1. **Create a Supabase Project**
   - Go to https://app.supabase.com and create a new project
   - Wait for the project to be created

2. **Run the Database Schema**
   - In Supabase Dashboard, go to SQL Editor
   - Copy and run the contents of `server/supabase/schema.sql`
   - This creates all necessary tables and security policies

3. **Get Your Credentials**
   - Go to Project Settings → API
   - Copy your Project URL, `anon` key, and `service_role` key

4. **Configure Environment Variables**

   **Backend** (`server/.env`):
   ```env
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   PORT=5000
   ```

   **Frontend** (root `.env`):
   ```env
   REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your_anon_key
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. **Configure Authentication**
   - In Supabase Dashboard → Authentication → Settings
   - Add `http://localhost:3000` to Site URL and Redirect URLs

For detailed setup instructions, see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

### Installation

1. **Install all dependencies** (frontend and backend):
   ```bash
   npm run install-all
   ```

   Or install them separately:
   ```bash
   # Install frontend dependencies
   npm install

   # Install backend dependencies
   cd server
   npm install
   cd ..
   ```

### Running the Application

#### Option 1: Run both frontend and backend together (Recommended)
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

#### Option 2: Run separately

**Terminal 1 - Backend:**
```bash
npm run server:dev
# or
cd server && npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm start
```

### Building for Production

1. **Build the React app:**
   ```bash
   npm run build
   ```

2. **Start the backend server:**
   ```bash
   npm run server
   ```

   The backend will serve the built React app if configured, or you can deploy them separately.

## API Endpoints

### Users API

Base URL: `http://localhost:5000/api/users`

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create a new user
  ```json
  {
    "name": "User Name",
    "email": "user@example.com" // optional
  }
  ```

### Groups API

Base URL: `http://localhost:5000/api/groups`

- `GET /api/groups` - Get all groups
- `GET /api/groups/:id` - Get group by ID
- `POST /api/groups` - Create a new group
  ```json
  {
    "name": "Group Name",
    "description": "Optional description",
    "createdBy": "userId",
    "members": ["userId1", "userId2"]
  }
  ```
- `PUT /api/groups/:id/members` - Update group members
- `DELETE /api/groups/:id` - Delete a group

### Expenses API

Base URL: `http://localhost:5000/api/expenses`

- `GET /api/expenses` - Get all expenses (optional query: `?groupId=xxx`)
- `GET /api/expenses/:id` - Get expense by ID
- `POST /api/expenses` - Create a new expense
  ```json
  {
    "groupId": "groupId",
    "description": "Dinner",
    "amount": 1000,
    "paidBy": "userId",
    "splitType": "equal", // or "exact" or "percentage"
    "splitDetails": {} // For equal: empty, for exact/percentage: {userId: amount/percentage}
  }
  ```
- `DELETE /api/expenses/:id` - Delete an expense

### Balances API

Base URL: `http://localhost:5000/api/balances`

- `GET /api/balances/users/:userId` - Get balances for a user (optional query: `?groupId=xxx`)
- `GET /api/balances/groups/:groupId` - Get balances for a group
- `GET /api/balances/groups/:groupId/simplified` - Get simplified balances (minimized transactions)
- `POST /api/balances/settle` - Settle a balance
  ```json
  {
    "fromUserId": "userId1",
    "toUserId": "userId2",
    "groupId": "groupId" // optional
  }
  ```

### Legacy Friends API (Backward Compatibility)

Base URL: `http://localhost:5000/api/friends`

- All original endpoints still available for backward compatibility

### Health Check

- `GET /api/health` - Check if server is running

## Environment Variables

Create a `.env` file in the root directory (optional):

```env
REACT_APP_API_URL=http://localhost:5000/api
PORT=5000
```

## Data Storage

The application uses **Supabase (PostgreSQL)** for data storage:
- **Users** - Stored in `public.users` table (linked to Supabase Auth)
- **Groups** - Stored in `public.groups` table
- **Group Members** - Junction table `public.group_members`
- **Expenses** - Stored in `public.expenses` table
- **Balances** - Stored in `public.balances` table

All data is secured with Row Level Security (RLS) policies that ensure users can only access their own data and groups they belong to.

## Authentication

The application uses **Supabase Authentication**:
- Email/Password authentication
- Secure JWT tokens
- Automatic user profile creation on signup
- Session management handled by Supabase

Users must sign up or sign in before using the application.

## Balance Simplification

The system uses a greedy algorithm to minimize the number of transactions:

1. Calculates net balance for each user (total owed - total owes)
2. Separates users into creditors (positive net) and debtors (negative net)
3. Matches largest creditor with largest debtor to minimize transactions

**Example:**
- A owes B: ₹100
- B owes C: ₹100
- **Simplified to:** A owes C: ₹100

This reduces 2 transactions to 1!

## Development

### Backend Development

The backend uses `nodemon` for auto-reloading during development. Changes to server files will automatically restart the server.

### Frontend Development

The React app uses `react-scripts` with hot-reloading. Changes to frontend files will automatically refresh in the browser.

## Troubleshooting

### Backend not starting
- Make sure port 5000 is not already in use
- Check that all backend dependencies are installed: `cd server && npm install`

### Frontend can't connect to backend
- Ensure the backend server is running on port 5000
- Check the browser console for CORS errors
- Verify `REACT_APP_API_URL` in `.env` matches your backend URL

### Data not persisting
- Check that `server/data/` directory exists and is writable
- Verify `server/data/friends.json` file permissions

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
"# eat-n-split-2" 
#   E a t - n - S p l i t  
 #   E a t - n - S p l i t  
 #   E a t - n - S p l i t  
 #   E a t - n - S p l i t  
 #   E a t - n - S p l i t  
 "# Eat-n-Split" 

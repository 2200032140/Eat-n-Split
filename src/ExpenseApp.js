import { useState, useEffect } from "react";
import { supabase } from "./config/supabase";
import { usersApi } from "./api/usersApi";
import { groupsApi } from "./api/groupsApi";
import { expensesApi } from "./api/expensesApi";
import { balancesApi } from "./api/balancesApi";

function Button({ children, onClick, disabled = false }) {
  return (
    <button className="button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default function ExpenseApp() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showBalances, setShowBalances] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    checkUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        loadData();
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkUser() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await loadData();
      }
    } catch (err) {
      console.error('Error checking user:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadData() {
    try {
      setLoading(true);
      const [usersData, groupsData] = await Promise.all([
        usersApi.getAllUsers(),
        groupsApi.getAllGroups(),
      ]);
      setUsers(usersData);
      setGroups(groupsData);
      
      if (groupsData.length > 0 && !selectedGroup) {
        setSelectedGroup(groupsData[0]);
        await loadGroupExpenses(groupsData[0].id);
      }
    } catch (err) {
      setError('Failed to load data.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadGroupExpenses(groupId) {
    try {
      const expensesData = await expensesApi.getAllExpenses(groupId);
      setExpenses(expensesData);
    } catch (err) {
      console.error('Error loading expenses:', err);
    }
  }

  async function handleCreateGroup(groupData) {
    try {
      console.log('Creating group with data:', groupData);
      const newGroup = await groupsApi.createGroup(groupData);
      console.log('Group created successfully:', newGroup);
      setGroups([...groups, newGroup]);
      setSelectedGroup(newGroup);
      setShowCreateGroup(false);
      setError(null);
      await loadGroupExpenses(newGroup.id);
    } catch (err) {
      const errorMessage = err.message || 'Failed to create group.';
      setError(errorMessage);
      console.error('Error creating group:', err);
      // Show more detailed error
      if (err.response) {
        console.error('Response error:', await err.response.json());
      }
    }
  }

  async function handleAddExpense(expenseData) {
    try {
      const newExpense = await expensesApi.createExpense({
        ...expenseData,
        groupId: selectedGroup.id,
      });
      setExpenses([...expenses, newExpense]);
      setShowAddExpense(false);
      setError(null);
      await loadGroupExpenses(selectedGroup.id);
    } catch (err) {
      setError(err.message || 'Failed to add expense.');
      console.error('Error adding expense:', err);
    }
  }

  async function handleDeleteExpense(expenseId) {
    try {
      await expensesApi.deleteExpense(expenseId);
      setExpenses(expenses.filter(e => e.id !== expenseId));
      await loadGroupExpenses(selectedGroup.id);
      setError(null);
    } catch (err) {
      setError('Failed to delete expense.');
      console.error('Error deleting expense:', err);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setGroups([]);
    setExpenses([]);
    setSelectedGroup(null);
  }

  if (loading) {
    return <div className="app"><p>Loading...</p></div>;
  }

  if (!user) {
    return null; // Auth component will be rendered by parent
  }

  return (
    <div className="app">
      <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
        <span style={{ marginRight: '10px' }}>Hello, {user.email}</span>
        <Button onClick={handleSignOut}>Sign Out</Button>
      </div>

      {error && (
        <div style={{
          position: 'fixed',
          top: '50px',
          right: '10px',
          background: '#ffe8cc',
          padding: '10px',
          borderRadius: '5px',
          zIndex: 1000
        }}>
          {error}
        </div>
      )}
      
      <div className="sidebar">
        <h2>Groups</h2>
        {groups.map(group => (
          <div
            key={group.id}
            className={selectedGroup?.id === group.id ? "selected" : ""}
            style={{
              padding: '10px',
              margin: '5px 0',
              cursor: 'pointer',
              borderRadius: '5px',
              background: selectedGroup?.id === group.id ? '#fff4e6' : 'transparent'
            }}
            onClick={() => {
              setSelectedGroup(group);
              loadGroupExpenses(group.id);
              setShowAddExpense(false);
              setShowBalances(false);
            }}
          >
            <h3>{group.name}</h3>
            <p style={{ fontSize: '1.2rem' }}>{group.members.length} members</p>
          </div>
        ))}
        
        {showCreateGroup && (
          <CreateGroupForm
            onCreateGroup={handleCreateGroup}
            onCancel={() => setShowCreateGroup(false)}
            currentUserId={user.id}
            users={users}
          />
        )}
        
        <Button onClick={() => setShowCreateGroup(!showCreateGroup)}>
          {showCreateGroup ? 'Close' : '+ Create Group'}
        </Button>
      </div>

      {selectedGroup && (
        <div style={{ flex: 1, padding: '20px' }}>
          <h1>{selectedGroup.name}</h1>
          
          <div style={{ marginBottom: '20px' }}>
            <Button onClick={() => {
              setShowAddExpense(!showAddExpense);
              setShowBalances(false);
            }}>
              {showAddExpense ? 'Close' : '+ Add Expense'}
            </Button>
            <Button onClick={() => {
              setShowBalances(!showBalances);
              setShowAddExpense(false);
            }} style={{ marginLeft: '10px' }}>
              View Balances
            </Button>
          </div>

          {showAddExpense && (
            <AddExpenseForm
              group={selectedGroup}
              users={users}
              currentUserId={user.id}
              onAddExpense={handleAddExpense}
              onCancel={() => setShowAddExpense(false)}
            />
          )}

          {showBalances && (
            <BalancesView groupId={selectedGroup.id} users={users} />
          )}

          <div style={{ marginTop: '30px' }}>
            <h2>Expenses</h2>
            {expenses.length === 0 ? (
              <p>No expenses yet. Add one to get started!</p>
            ) : (
              <ExpensesList
  expenses={expenses}
  users={users}
  onDelete={handleDeleteExpense}
  currentUserId={user.id}
  members={selectedGroup?.members || []}
/>

            )}
          </div>
        </div>
      )}

      {!selectedGroup && (
        <div style={{ flex: 1, padding: '20px', textAlign: 'center' }}>
          <h2>Welcome to Expense Sharing!</h2>
          <p>Create a group to get started.</p>
        </div>
      )}
    </div>
  );
}

function CreateGroupForm({ onCreateGroup, onCancel, currentUserId, users }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([currentUserId]);
  const [emailSearch, setEmailSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Debounced email search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (emailSearch.length >= 2) {
        searchUsers();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailSearch, selectedMembers]);

  async function searchUsers() {
    try {
      setSearching(true);
      const trimmedSearch = emailSearch.trim();
      if (trimmedSearch.length < 2) {
        setSearchResults([]);
        return;
      }
      console.log('Searching for:', trimmedSearch);
      const results = await usersApi.searchUsersByEmail(trimmedSearch);
      console.log('Search results received:', results);
      // Filter out already selected members
      const filtered = results.filter(u => !selectedMembers.includes(u.id));
      console.log('Filtered results:', filtered);
      setSearchResults(filtered);
    } catch (err) {
      console.error('Error searching users:', err);
      console.error('Error details:', err.message);
      setSearchResults([]);
      // Show error to user
      alert(`Search error: ${err.message}. Check console for details.`);
    } finally {
      setSearching(false);
    }
  }

  function addMember(userId) {
    if (!selectedMembers.includes(userId)) {
      setSelectedMembers([...selectedMembers, userId]);
      setEmailSearch("");
      setSearchResults([]);
    }
  }

  function removeMember(userId) {
    if (userId !== currentUserId) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name) {
      alert('Please enter a group name');
      return;
    }
    if (selectedMembers.length === 0) {
      alert('Please add at least one member');
      return;
    }
    try {
      console.log('Submitting group:', { name, description, members: selectedMembers });
      await onCreateGroup({
        name,
        description,
        members: selectedMembers,
      });
      setName("");
      setDescription("");
      setSelectedMembers([currentUserId]);
      setEmailSearch("");
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      alert(`Failed to create group: ${err.message}`);
    }
  }

  const memberUsers = selectedMembers.map(id => {
    // We'll need to fetch user details, but for now use a placeholder
    return { id, name: 'Loading...' };
  });

  return (
    <form className="form-add-friend" onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
      <label>📁 Group Name</label>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="e.g., Roommates, Trip to Goa"
      />

      <label>📝 Description</label>
      <input
        type="text"
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Optional"
      />

      <label>👥 Members</label>
      
      {/* Selected members */}
      <div style={{ marginBottom: '10px' }}>
        {selectedMembers.map(userId => {
          // Find user details
          const user = users.find(u => u.id === userId) || { id: userId, name: 'You', email: '' };
          return (
            <div
              key={userId}
              style={{
                display: 'inline-block',
                background: '#ffe8cc',
                padding: '5px 10px',
                borderRadius: '5px',
                margin: '5px 5px 5px 0',
                fontSize: '1.2rem'
              }}
            >
              {user.name || user.email}
              {userId !== currentUserId && (
                <button
                  type="button"
                  onClick={() => removeMember(userId)}
                  style={{
                    marginLeft: '5px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#e03131'
                  }}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Email search */}
      <label>🔍 Add Member by Email</label>
      <input
        type="email"
        value={emailSearch}
        onChange={e => setEmailSearch(e.target.value)}
        placeholder="Search by email..."
        style={{ marginBottom: '5px' }}
      />

      {/* Search results */}
      {searchResults.length > 0 && (
        <div style={{
          background: 'white',
          border: '1px solid #ddd',
          borderRadius: '5px',
          maxHeight: '150px',
          overflowY: 'auto',
          marginBottom: '10px'
        }}>
          {searchResults.map(user => (
            <div
              key={user.id}
              onClick={() => addMember(user.id)}
              style={{
                padding: '10px',
                cursor: 'pointer',
                borderBottom: '1px solid #eee'
              }}
              onMouseEnter={(e) => e.target.style.background = '#f0f0f0'}
              onMouseLeave={(e) => e.target.style.background = 'white'}
            >
              <strong>{user.name || 'No name'}</strong> ({user.email})
            </div>
          ))}
        </div>
      )}

      {searching && <p style={{ fontSize: '1.2rem', color: '#666' }}>Searching...</p>}
      {emailSearch.trim().length >= 2 && !searching && searchResults.length === 0 && (
        <p style={{ fontSize: '1.2rem', color: '#666' }}>
          No users found matching "{emailSearch}"
        </p>
      )}

      <div style={{ display: 'flex', gap: '10px' }}>
        <Button type="submit">Create</Button>
        <Button type="button" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function AddExpenseForm({ group, users, currentUserId, onAddExpense, onCancel }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [splitType, setSplitType] = useState("equal");
  const [splitDetails, setSplitDetails] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSplitTypeChange(newType) {
    setSplitType(newType);
    setSplitDetails({});
  }

  function updateSplitDetail(userId, value) {
    setSplitDetails({
      ...splitDetails,
      [userId]: parseFloat(value) || 0,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!description || !amount) return;

    setIsSubmitting(true);
    try {
      const expenseData = {
        description,
        amount: parseFloat(amount),
        paidBy,
        splitType,
        splitDetails: splitType === 'equal' ? {} : splitDetails,
      };
      await onAddExpense(expenseData);
      setDescription("");
      setAmount("");
      setPaidBy(currentUserId);
      setSplitType("equal");
      setSplitDetails({});
    } catch (err) {
      // Error handled by parent
    } finally {
      setIsSubmitting(false);
    }
  }

  const groupMembers = users.filter(u => group.members.includes(u.id));

  return (
    <form className="form-split-bill" onSubmit={handleSubmit}>
      <h2>Add Expense</h2>

      <label>📝 Description</label>
      <input
        type="text"
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="e.g., Dinner, Groceries"
      />

      <label>💰 Amount</label>
      <input
        type="number"
        step="0.01"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        placeholder="0.00"
      />

      <label>💳 Paid By</label>
      <select value={paidBy} onChange={e => setPaidBy(e.target.value)}>
        {groupMembers.map(user => (
          <option key={user.id} value={user.id}>{user.name}</option>
        ))}
      </select>

      <label>📊 Split Type</label>
      <select value={splitType} onChange={e => handleSplitTypeChange(e.target.value)}>
        <option value="equal">Equal</option>
        <option value="exact">Exact Amount</option>
        <option value="percentage">Percentage</option>
      </select>

      {splitType === 'exact' && (
        <>
          <label>💵 Exact Amounts</label>
          {groupMembers.map(user => (
            <div key={user.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '10px', alignItems: 'center' }}>
              <span>{user.name}:</span>
              <input
                type="number"
                step="0.01"
                value={splitDetails[user.id] || ""}
                onChange={e => updateSplitDetail(user.id, e.target.value)}
                placeholder="0.00"
              />
            </div>
          ))}
        </>
      )}

      {splitType === 'percentage' && (
        <>
          <label>📈 Percentages</label>
          {groupMembers.map(user => (
            <div key={user.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '10px', alignItems: 'center' }}>
              <span>{user.name}:</span>
              <input
                type="number"
                step="0.01"
                value={splitDetails[user.id] || ""}
                onChange={e => updateSplitDetail(user.id, e.target.value)}
                placeholder="0"
              />
            </div>
          ))}
        </>
      )}

      <div style={{ display: 'flex', gap: '10px' }}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Expense'}
        </Button>
        <Button type="button" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}


function calculateUserShare(expense, members) {
  const total = expense.amount;
  const shares = {};

  if (expense.splitType === "equal") {
    const perPerson = total / members.length;
    members.forEach(id => {
      shares[id] = perPerson;
    });
  }

  if (expense.splitType === "exact") {
    return expense.splitDetails;
  }

  if (expense.splitType === "percentage") {
    members.forEach(id => {
      shares[id] = (total * (expense.splitDetails[id] || 0)) / 100;
    });
  }

  return shares;
}


function ExpensesList({ expenses, users, onDelete, currentUserId, members }) {

  const userMap = {};
  users.forEach(u => (userMap[u.id] = u.name));

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {expenses.map(expense => {
        const split =
  expense.splitDetails && Object.keys(expense.splitDetails).length > 0
    ? expense.splitDetails
    : calculateUserShare(expense, members);

        const myShare = split[currentUserId] || 0;

        let message = "Settled";
        let color = "#868e96";

        // I paid
        if (expense.paidBy === currentUserId) {
          const others = Object.entries(split)
            .filter(([uid, amt]) => uid !== currentUserId && amt > 0)
            .map(([uid, amt]) => `${userMap[uid]} should give you ₹${amt.toFixed(2)}`);

          if (others.length > 0) {
            message = others.join(", ");
            color = "#2f9e44"; // green
          }
        }
        // Someone else paid
        else if (myShare > 0) {
          message = `You owe ${userMap[expense.paidBy]} ₹${myShare.toFixed(2)}`;
          color = "#e03131"; // red
        }

        return (
          <li
            key={expense.id}
            style={{
              background: "#fff",
              borderLeft: `6px solid ${color}`,
              padding: "16px",
              margin: "12px 0",
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
            }}
          >
            <h3>{expense.description}</h3>

            <p>
              💳 <strong>{userMap[expense.paidBy]}</strong> paid ₹
              {expense.amount.toFixed(2)}
            </p>

            <p style={{ fontWeight: "bold", color }}>{message}</p>

            <button
              onClick={() => onDelete(expense.id)}
              style={{
                background: "#ffe3e3",
                border: "none",
                padding: "6px 12px",
                borderRadius: "6px",
                cursor: "pointer",
                color: "#c92a2a"
              }}
            >
              Delete
            </button>
          </li>
        );
      })}
    </ul>
  );
}





function BalancesView({ groupId, users }) {
  const [balances, setBalances] = useState([]);
  const [simplified, setSimplified] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSimplified, setShowSimplified] = useState(false);

  useEffect(() => {
    async function loadBalances() {
      try {
        setLoading(true);
        const [regular, simplifiedData] = await Promise.all([
          balancesApi.getGroupBalances(groupId),
          balancesApi.getSimplifiedBalances(groupId),
        ]);
        setBalances(regular);
        setSimplified(simplifiedData);
      } catch (err) {
        console.error('Error loading balances:', err);
      } finally {
        setLoading(false);
      }
    }
    loadBalances();
  }, [groupId]);

  const userMap = {};
  users.forEach(u => { userMap[u.id] = u.name; });

  if (loading) return <p>Loading balances...</p>;

  const balancesToShow = showSimplified ? simplified : balances;

  return (
    <div style={{ background: '#fff4e6', padding: '20px', borderRadius: '7px', marginTop: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2>Balances</h2>
        <Button onClick={() => setShowSimplified(!showSimplified)}>
          {showSimplified ? 'Show Detailed' : 'Show Simplified'}
        </Button>
      </div>

      {balancesToShow.length === 0 ? (
        <p>No balances. All settled up! 🎉</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {balancesToShow.map((balance, index) => (
            <li
              key={balance.id || index}
              style={{
                padding: '10px',
                margin: '5px 0',
                background: 'white',
                borderRadius: '5px',
              }}
            >
              <span className="red">
                {userMap[balance.from_user || balance.fromUser] || (balance.from_user || balance.fromUser)} owes{" "}
                {userMap[balance.to_user || balance.toUser] || (balance.to_user || balance.toUser)} ₹{parseFloat(balance.amount).toFixed(2)}
              </span>
              {showSimplified && (
                <Button
                  onClick={async () => {
                    try {
                      await balancesApi.settleBalance(
                        balance.from_user || balance.fromUser,
                        balance.to_user || balance.toUser,
                        groupId
                      );
                      // Reload balances
                      const [regular, simplifiedData] = await Promise.all([
                        balancesApi.getGroupBalances(groupId),
                        balancesApi.getSimplifiedBalances(groupId),
                      ]);
                      setBalances(regular);
                      setSimplified(simplifiedData);
                    } catch (err) {
                      console.error('Error settling balance:', err);
                    }
                  }}
                  style={{ marginLeft: '10px', padding: '5px 10px', fontSize: '1.2rem' }}
                >
                  Settle
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

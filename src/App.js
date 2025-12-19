import { useState, useEffect } from "react";
import { friendsApi } from "./api/friendsApi";

function Button ({children, onClick}){
  return <button className="button" onClick={onClick}>{children}</button>
}

export default function App(){
  const [friends, setFriends] = useState([]);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [selectFriend, setSelectFriend] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bill, setBill] = useState("");

  // Fetch friends on component mount
  useEffect(() => {
    async function fetchFriends() {
      try {
        setLoading(true);
        const data = await friendsApi.getAllFriends();
        setFriends(data);
        setError(null);
      } catch (err) {
        setError('Failed to load friends. Make sure the backend server is running.');
        console.error('Error fetching friends:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFriends();
  }, []);

  function handleFunction(){
    setShowAddFriend(!showAddFriend);
    
  }

  function handleSelection(friend){
    // setSelectFriend(friend);
    setSelectFriend((cur)=>cur?.id === friend?.id ? null : friend);
    setShowAddFriend(false);
    setBill("");
  }

  async function handleSplitBll(value){
    try {
      const updatedFriend = await friendsApi.updateFriendBalance(selectFriend.id, value);
      setFriends(friends => 
        friends.map(friend =>
          (friend.id === selectFriend.id ? updatedFriend : friend)));
      setSelectFriend(null);
      setError(null);
    } catch (err) {
      setError('Failed to update balance. Please try again.');
      console.error('Error updating balance:', err);
    }
  }

  if (loading) {
    return <div className="app"><p>Loading friends...</p></div>;
  }

  if (error && friends.length === 0) {
    return <div className="app"><p className="red">{error}</p></div>;
  }
  return <div className="app">
    {error && <div style={{position: 'fixed', top: '10px', right: '10px', background: '#ffe8cc', padding: '10px', borderRadius: '5px'}}>{error}</div>}
    <div className="sidebar">
    
      <FriendLists friends={friends} handleSelection={handleSelection} selectFriend={selectFriend} setBill={setBill}/>
      {showAddFriend && <AddFriendForm setFriends={setFriends} setShowAddFriend={setShowAddFriend} setError={setError} />}
      <Button onClick={handleFunction} >{showAddFriend? 'Close': 'Add friend'}</Button>
      
    </div>

      {selectFriend && <FormSplitBill selectFriend={selectFriend} handleSplitBll={handleSplitBll} bill={bill} setBill={setBill}/>}

  </div>
}

function FriendLists({friends, handleSelection, selectFriend, setBill}){
  // const friends = initialFriends;
  return <ul>
    {friends.map(friend => <Friend friend={friend} handleSelection={handleSelection}selectFriend={selectFriend} key={friend.id} setBill={setBill}/> )}
  </ul>
}

function Friend({friend, handleSelection, selectFriend, stBill}){

  const isSelected = selectFriend?.id === friend?.id;

  return <li className={isSelected? "selected" : ""}>
    <img src={friend.image} alt={friend.name}/>
    <h3>{friend.name}</h3>

    {friend.balance <0 && (
      <p className="red">You owe {friend.name} ₹{Math.abs(friend.balance)}</p>
    )}

{friend.balance >0 && (
      <p className="green">{friend.name} owes you ₹{Math.abs(friend.balance)}</p>
    )}

{friend.balance === 0 && (
      <p>You and {friend.name} even</p>
    )}

    <Button onClick={()=>handleSelection(friend)}>{isSelected? "Close":"Select" }</Button>
    
  </li>
}




function AddFriendForm({setFriends, setShowAddFriend, setError}){

  const [name, setName] = useState("");
  let [image, setImage] = useState("zoro1.jpg");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e){
    e.preventDefault();

    if(!name) return;

    setIsSubmitting(true);
    try {
      const newFriend = await friendsApi.createFriend({
        name,
        image,
        balance: 0
      });

      setFriends(friends => [...friends, newFriend]);
      setImage('zoro1.jpg');
      setName('');
      setShowAddFriend(false);
      setError(null);
    } catch (err) {
      setError('Failed to add friend. Please try again.');
      console.error('Error creating friend:', err);
    } finally {
      setIsSubmitting(false);
    }
  }

  return(

  <form className="form-add-friend" onSubmit={handleSubmit}>
            <label>🧑‍🤝‍🧑 Friend</label>
            <input type="text" value={name} onChange={e=>setName(e.target.value)}/>

            <label>🖼️ Image url</label>
            <input type="text" value={image} onChange={e=>setImage(e.target.value)}/>

            <Button disabled={isSubmitting}>{isSubmitting ? 'Adding...' : 'Add'}</Button>
    </form>
  )
}

function FormSplitBill ({selectFriend, handleSplitBll, bill, setBill}){

  // const [bill, setBill] = useState("");
  const [payedByUser, setPayedByUser] = useState("");
  const payedByFriend = bill? bill-payedByUser : "";

  const [whoIsPaying, setWhoIsPaying] = useState("user");

  function handleSubmit(e){
    e.preventDefault();

    if(!bill || !payedByUser) return;

    handleSplitBll(whoIsPaying === "user" ? payedByFriend : -payedByUser );
  }
  return (
    <form className="form-split-bill" onSubmit={handleSubmit}>
      <h2>Split bill with {selectFriend.name}</h2>

      <label>💰 Bill value</label>
      <input type="text" value={bill} onChange={(e)=>setBill(Number(e.target.value))}/>

      <label>🧑‍🦰 Your expenses</label>
      <input type="text"  value={payedByUser} onChange={(e)=>setPayedByUser(Number(e.target.value) > bill ? payedByUser : Number(e.target.value))}/>

      <label>🧑🏻‍🤝‍🧑🏼 {selectFriend.name}'s expenses</label>
      <input type="text" disabled  value={payedByFriend}/>

      <label>🤑 Who is paying the bill</label>
      <select  value={whoIsPaying} onChange={(e)=>setWhoIsPaying((e.target.value))}>
        <option value='user' >You</option>
        <option value='friend'>{selectFriend.name}</option>
      </select>

      <Button>Split bill</Button>
    </form>
  )
}
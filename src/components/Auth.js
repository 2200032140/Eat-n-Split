import { useState } from 'react';
import { supabase } from '../config/supabase';

export default function Auth({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleAuth(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign up
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name || email.split('@')[0]
            }
          }
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          // Update user profile with name
          const { error: updateError } = await supabase
            .from('users')
            .update({ name: name || email.split('@')[0] })
            .eq('id', data.user.id);

          if (updateError) console.error('Error updating profile:', updateError);
          onAuthSuccess(data.user);
        }
      } else {
        // Sign in
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) throw signInError;
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const labelStyle = {
  display: "block",
  marginBottom: "6px",
  fontSize: "14px",
  fontWeight: 600,
  color: "#374151",
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid #d1d5db",
  fontSize: "15px",
  outline: "none",
};


  return (
  <div
    style={{
      height: "100vh",
  width: "100vw",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background:  "#ff922b", // full orange background

      fontFamily: "Inter, system-ui, sans-serif",
    }}
  >
    <div
      style={{
        width: "100%",
        maxWidth: "420px",
        background: "#ffffff",
        borderRadius: "14px",
        padding: "36px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <h1 style={{ margin: 0, fontSize: "26px", fontWeight: 700 }}>
          {isSignUp ? "Create account" : "Welcome back"}
        </h1>
        <p style={{ marginTop: "8px", color: "#666", fontSize: "14px" }}>
          {isSignUp
            ? "Start tracking expenses with friends"
            : "Sign in to manage your expenses"}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            background: "#fff1f2",
            color: "#b91c1c",
            padding: "10px 12px",
            borderRadius: "8px",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleAuth}>
        {/* Name */}
        {isSignUp && (
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              style={inputStyle}
            />
          </div>
        )}

        {/* Email */}
        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            style={inputStyle}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: "22px" }}>
          <label style={labelStyle}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
            style={inputStyle}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            fontSize: "16px",
            fontWeight: 600,
            background: loading ? "#a5b4fc" : "#ff922b",
            color: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "all 0.2s ease",
          }}
        >
          {loading
            ? "Please wait..."
            : isSignUp
            ? "Create account"
            : "Sign in"}
        </button>
      </form>

      {/* Switch */}
      <div style={{ textAlign: "center", marginTop: "22px" }}>
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError(null);
          }}
          style={{
            background: "none",
            border: "none",
            color: "#6366f1",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          {isSignUp
            ? "Already have an account? Sign in"
            : "Don’t have an account? Sign up"}
        </button>
      </div>
    </div>
  </div>
);

}


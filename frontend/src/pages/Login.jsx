import React, { useEffect, useState } from 'react';
import api from '../api';

function Login({ onLogin, goToRegister, selectedDemo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDemo) {
      setError('');
      setEmail(selectedDemo.email);
      setPassword(selectedDemo.password);
      setMsg(selectedDemo.msg);
    }
  }, [selectedDemo]);

  async function submitForm(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        backgroundColor: '#fff',
        padding: '28px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        width: '100%',
        maxWidth: '420px',
        height: '430px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      <h2 style={{ marginBottom: '6px', textAlign: 'center', color: '#222' }}>Login</h2>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#666', marginBottom: '18px' }}>
        Sign in to your company account
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <form onSubmit={submitForm}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px' }}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#0d6efd',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#555' }}>
        New company?{' '}
        <button
          type="button"
          onClick={goToRegister}
          style={{ background: 'none', border: 'none', color: '#0d6efd', fontWeight: 'bold', cursor: 'pointer' }}
        >
          Register here
        </button>
      </p>
    </div>
  );
}

export default Login;

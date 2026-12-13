import React, { useEffect, useState } from 'react';
import api from '../api';

function LoginPage({ onLoginSuccess, goToRegister, demoUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (demoUser) {
      setError('');
      setEmail(demoUser.email);
      setPassword(demoUser.password);
      setInfo(demoUser.info);
    }
  }, [demoUser]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      onLoginSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        padding: '28px',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.06)',
        width: '100%',
        maxWidth: '420px',
        height: '430px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      <h2 style={{ marginBottom: '6px', textAlign: 'center', color: '#0f172a' }}>
        Welcome Back
      </h2>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#64748b', marginBottom: '18px' }}>
        Login to your Multi-Tenant SaaS account
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {info && <div className="alert alert-success">{info}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px', color: '#334155' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px', color: '#334155' }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px' }}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#475569' }}>
        New company?{' '}
        <button
          type="button"
          onClick={goToRegister}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Register Organization
        </button>
      </p>
    </div>
  );
}

export default LoginPage;

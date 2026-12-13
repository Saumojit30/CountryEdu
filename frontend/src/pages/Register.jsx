import React, { useState } from 'react';
import api from '../api';

function Register({ onLogin, goToLogin }) {
  const [orgName, setOrgName] = useState('');
  const [industry, setIndustry] = useState('Technology');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submitForm(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', { orgName, industry, name, email, password });
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    fontSize: '14px'
  };

  return (
    <div
      style={{
        maxWidth: '430px',
        margin: '20px auto',
        backgroundColor: '#fff',
        padding: '28px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}
    >
      <h2 style={{ marginBottom: '6px', textAlign: 'center', color: '#222' }}>Create Company</h2>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#666', marginBottom: '18px' }}>
        Register a new organization and admin user
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submitForm}>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
            Company Name
          </label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g. Bright Tech"
            style={inputStyle}
            required
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
            Industry
          </label>
          <input
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
            Your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            style={inputStyle}
            required
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@company.com"
            style={inputStyle}
            required
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            style={inputStyle}
            required
          />
        </div>

        <button
          type="submit"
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
          Register
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#555' }}>
        Already have an account?{' '}
        <button
          type="button"
          onClick={goToLogin}
          style={{ background: 'none', border: 'none', color: '#0d6efd', fontWeight: 'bold', cursor: 'pointer' }}
        >
          Back to Login
        </button>
      </p>
    </div>
  );
}

export default Register;

import React, { useState } from 'react';
import api from '../api';

function RegisterPage({ onLoginSuccess, goToLogin }) {
  const [orgName, setOrgName] = useState('');
  const [industry, setIndustry] = useState('Technology');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', {
        orgName,
        industry,
        name,
        email,
        password
      });
      onLoginSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '14px'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 'bold',
    marginBottom: '5px',
    color: '#334155'
  };

  return (
    <div
      style={{
        maxWidth: '450px',
        margin: '20px auto',
        backgroundColor: '#ffffff',
        padding: '28px',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.06)'
      }}
    >
      <h2 style={{ marginBottom: '6px', textAlign: 'center', color: '#0f172a' }}>
        Register New Organization
      </h2>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#64748b', marginBottom: '18px' }}>
        Create your company workspace and admin account
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '12px' }}>
          <label style={labelStyle}>Organization Name</label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g. Acme Solutions"
            style={inputStyle}
            required
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={labelStyle}>Industry</label>
          <input
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. Software"
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={labelStyle}>Admin Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            style={inputStyle}
            required
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={labelStyle}>Admin Email</label>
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
          <label style={labelStyle}>Password (min 6 chars)</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create password"
            style={inputStyle}
            required
          />
        </div>

        <button
          type="submit"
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
          Create Organization
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#475569' }}>
        Already have an account?{' '}
        <button
          type="button"
          onClick={goToLogin}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Back to Login
        </button>
      </p>
    </div>
  );
}

export default RegisterPage;

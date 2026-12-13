import React, { useEffect, useState } from 'react';
import api from '../api';

function DemoBox({ onPick }) {
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    api
      .get('/auth/quick-accounts')
      .then((res) => setAccounts(res.data))
      .catch(() => {});
  }, []);

  function pickAccount(acc) {
    const isDemo = acc.email.endsWith('@orga.com') || acc.email.endsWith('@orgb.com');
    if (isDemo) {
      onPick(acc.email, '123456', 'Demo password filled for ' + acc.orgName);
    } else {
      onPick(acc.email, '', 'Selected ' + acc.orgName + '. Enter password.');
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
        flexDirection: 'column'
      }}
    >
      <h3 style={{ marginBottom: '6px', color: '#222' }}>Quick Demo Accounts</h3>
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>
        Click any account to fill email (Demo password: <b>123456</b>)
      </p>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          paddingRight: '4px'
        }}
      >
        {accounts.length === 0 ? (
          <span style={{ fontSize: '13px', color: '#666' }}>No accounts yet.</span>
        ) : (
          accounts.map((acc) => (
            <button
              key={acc._id}
              type="button"
              onClick={() => pickAccount(acc)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                backgroundColor: '#f8f9fa',
                border: '1px solid #ddd',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '13px',
                color: '#222',
                flexShrink: 0
              }}
            >
              <span>
                <b>{acc.orgName}</b>
                <br />
                <span style={{ fontSize: '12px', color: '#666' }}>{acc.email}</span>
              </span>
              <span className="badge badge-blue">{acc.role}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default DemoBox;

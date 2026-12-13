import React, { useEffect, useState } from 'react';
import api from '../api';

function SecurityTest({ user, org }) {
  const [targets, setTargets] = useState({});
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get('/auth/demo-targets').then((res) => setTargets(res.data)).catch(() => {});
  }, []);

  async function testQueryTamper() {
    const id = targets.otherOrgId || '64f000000000000000000000';
    try {
      const res = await api.get('/employees?organizationId=' + id);
      setResult({ url: 'GET /employees?organizationId=' + id, status: res.status, data: res.data });
    } catch (err) {
      setResult({ url: 'GET /employees?organizationId=' + id, status: err.response?.status, data: err.response?.data });
    }
  }

  async function testBodyTamper() {
    const id = targets.otherOrgId || '64f000000000000000000000';
    try {
      const res = await api.post('/employees', {
        organizationId: id,
        name: 'Test',
        email: 'test@test.com',
        department: 'IT',
        position: 'Dev'
      });
      setResult({ url: 'POST /employees (body organizationId=' + id + ')', status: res.status, data: res.data });
    } catch (err) {
      setResult({ url: 'POST /employees (body organizationId=' + id + ')', status: err.response?.status, data: err.response?.data });
    }
  }

  async function testDirectId() {
    if (!targets.otherEmployeeId) {
      return setResult({ url: 'Direct ID', status: 'N/A', data: { message: 'Run seed first' } });
    }
    try {
      const res = await api.get('/employees/' + targets.otherEmployeeId);
      setResult({ url: 'GET /employees/' + targets.otherEmployeeId, status: res.status, data: res.data });
    } catch (err) {
      setResult({ url: 'GET /employees/' + targets.otherEmployeeId, status: err.response?.status, data: err.response?.data });
    }
  }

  return (
    <div className="card">
      <h3>Cross-Organization Security Test</h3>
      <p style={{ marginBottom: '12px', fontSize: '14px' }}>
        Logged in: <b>{org?.name}</b> (<code>{user.organizationId}</code>)
        {targets.otherOrgId && (
          <>
            {' '}| Target: <b>{targets.otherOrgName}</b> (<code>{targets.otherOrgId}</code>)
          </>
        )}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        <button className="btn btn-danger" onClick={testQueryTamper}>1. Change Query Org ID</button>
        <button className="btn btn-danger" onClick={testBodyTamper}>2. Change Body Org ID</button>
        <button className="btn btn-danger" onClick={testDirectId}>3. Fetch Other Org Employee</button>
      </div>

      {result && (
        <div className="demo-box">
          <p><b>Request:</b> <code>{result.url}</code></p>
          <p style={{ marginTop: '6px' }}><b>Status:</b> <span className="badge badge-red">{result.status}</span></p>
          <div className="code-block">{JSON.stringify(result.data, null, 2)}</div>
        </div>
      )}
    </div>
  );
}

export default SecurityTest;

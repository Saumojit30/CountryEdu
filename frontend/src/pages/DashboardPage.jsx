import React, { useEffect, useState } from 'react';
import api from '../api';

function DashboardPage({ user, org }) {
  const [stats, setStats] = useState({ employees: 0, projects: 0, documents: 0 });
  const [team, setTeam] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [msg, setMsg] = useState('');

  async function loadDashboard() {
    try {
      const empRes = await api.get('/employees?limit=1');
      const projRes = await api.get('/projects?limit=1');
      const docRes = await api.get('/documents?limit=1');

      setStats({
        employees: empRes.data.total,
        projects: projRes.data.total,
        documents: docRes.data.total
      });

      if (user.role === 'admin' || user.role === 'manager') {
        const usersRes = await api.get('/auth/users');
        setTeam(usersRes.data);
      }
    } catch (err) {
      console.log('Dashboard load error', err);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleAddUser(e) {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/auth/users', { name, email, password, role });
      setName('');
      setEmail('');
      setPassword('');
      setMsg('Team member added to your organization.');
      loadDashboard();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error adding user');
    }
  }

  async function handleRoleChange(userId, newRole) {
    try {
      await api.put('/auth/users/' + userId + '/role', { role: newRole });
      setMsg('Role updated.');
      loadDashboard();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error updating role');
    }
  }

  return (
    <div>
      <div className="card">
        <h3>Welcome, {user.name}</h3>
        <p>
          <strong>Organization:</strong> {org?.name} | <strong>Tenant ID:</strong>{' '}
          <code>{user.organizationId}</code> | <strong>Your Role:</strong>{' '}
          <span className="badge badge-blue">{user.role}</span>
        </p>
      </div>

      <div className="grid-3">
        <div className="stat-card">
          <p>Organization Employees</p>
          <h2>{stats.employees}</h2>
        </div>
        <div className="stat-card">
          <p>Active Projects</p>
          <h2>{stats.projects}</h2>
        </div>
        <div className="stat-card">
          <p>Documents Stored</p>
          <h2>{stats.documents}</h2>
        </div>
      </div>

      {user.role === 'admin' && (
        <div className="card">
          <h3>Add Team Member (Same Organization)</h3>
          {msg && <div className="alert alert-success">{msg}</div>}
          <form className="form-row" onSubmit={handleAddUser}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" className="btn">
              Add User
            </button>
          </form>
        </div>
      )}

      {(user.role === 'admin' || user.role === 'manager') && (
        <div className="card">
          <h3>Organization Users & Roles</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  {user.role === 'admin' && <th>Change Role</th>}
                </tr>
              </thead>
              <tbody>
                {team.map((member) => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>
                      <span className="badge badge-blue">{member.role}</span>
                    </td>
                    {user.role === 'admin' && (
                      <td>
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member._id, e.target.value)}
                          style={{ width: 'auto' }}
                        >
                          <option value="employee">employee</option>
                          <option value="manager">manager</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
export default DashboardPage;

import React, { useEffect, useState } from 'react';
import api from '../api';

function Employees({ user }) {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [position, setPosition] = useState('');
  const [salary, setSalary] = useState('');
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const canEdit = user.role === 'admin' || user.role === 'manager';

  async function loadEmployees(p = page) {
    try {
      const res = await api.get('/employees', {
        params: { search, department, status, page: p, limit: 5 }
      });
      setList(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Load failed');
    }
  }

  useEffect(() => {
    loadEmployees(page);
  }, [page, department, status]);

  async function addEmployee(e) {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    try {
      await api.post('/employees', { name, email, department: dept, position, salary });
      setName('');
      setEmail('');
      setPosition('');
      setSalary('');
      setMsg('Employee added');
      loadEmployees(1);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Error');
    }
  }

  async function deleteEmployee(id) {
    try {
      await api.delete('/employees/' + id);
      loadEmployees(page);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div>
      {canEdit && (
        <div className="card">
          <h3>Add Employee</h3>
          {msg && <div className="alert alert-success">{msg}</div>}
          {errMsg && <div className="alert alert-error">{errMsg}</div>}
          <form className="form-row" onSubmit={addEmployee}>
            <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <select value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="Engineering">Engineering</option>
              <option value="HR">HR</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="Finance">Finance</option>
            </select>
            <input type="text" placeholder="Position" value={position} onChange={(e) => setPosition(e.target.value)} required />
            <input type="number" placeholder="Salary" value={salary} onChange={(e) => setSalary(e.target.value)} />
            <button type="submit" className="btn">Save</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Employees</h3>
        <form
          className="form-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadEmployees(1);
          }}
        >
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="HR">HR</option>
            <option value="Sales">Sales</option>
            <option value="Marketing">Marketing</option>
            <option value="Finance">Finance</option>
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="on-leave">On Leave</option>
            <option value="inactive">Inactive</option>
          </select>
          <button type="submit" className="btn">Search</button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Position</th>
                <th>Salary</th>
                <th>Status</th>
                {user.role === 'admin' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan="7">No employees found</td></tr>
              ) : (
                list.map((emp) => (
                  <tr key={emp._id}>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>{emp.position}</td>
                    <td>₨ {emp.salary}</td>
                    <td><span className="badge badge-green">{emp.status}</span></td>
                    {user.role === 'admin' && (
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteEmployee(emp._id)}>
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
export default Employees;

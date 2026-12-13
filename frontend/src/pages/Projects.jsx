import React, { useEffect, useState } from 'react';
import api from '../api';

function Projects({ user }) {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [budget, setBudget] = useState('');
  const [msg, setMsg] = useState('');

  const canEdit = user.role === 'admin' || user.role === 'manager';

  async function loadProjects(p = page) {
    try {
      const res = await api.get('/projects', {
        params: { search, status: statusFilter, page: p, limit: 5 }
      });
      setList(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    loadProjects(page);
  }, [page, statusFilter]);

  async function addProject(e) {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/projects', { title, description, priority, budget });
      setTitle('');
      setDescription('');
      setBudget('');
      setMsg('Project added');
      loadProjects(1);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  }

  async function updateStatus(id, status) {
    await api.put('/projects/' + id, { status });
    loadProjects(page);
  }

  async function removeProject(id) {
    await api.delete('/projects/' + id);
    loadProjects(page);
  }

  return (
    <div>
      {canEdit && (
        <div className="card">
          <h3>Add Project</h3>
          {msg && <div className="alert alert-success">{msg}</div>}
          <form className="form-row" onSubmit={addProject}>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input type="number" placeholder="Budget" value={budget} onChange={(e) => setBudget(e.target.value)} />
            <button type="submit" className="btn">Save</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Projects</h3>
        <form
          className="form-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadProjects(1);
          }}
        >
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="planned">Planned</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <button type="submit" className="btn">Search</button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Priority</th>
                <th>Budget</th>
                <th>Status</th>
                {canEdit && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}</td>
                  <td>{p.description}</td>
                  <td><span className="badge badge-yellow">{p.priority}</span></td>
                  <td>${p.budget}</td>
                  <td><span className="badge badge-blue">{p.status}</span></td>
                  {canEdit && (
                    <td>
                      <select
                        value={p.status}
                        onChange={(e) => updateStatus(p._id, e.target.value)}
                        style={{ width: 'auto', marginRight: '6px' }}
                      >
                        <option value="planned">planned</option>
                        <option value="in-progress">in-progress</option>
                        <option value="completed">completed</option>
                      </select>
                      <button className="btn btn-danger btn-sm" onClick={() => removeProject(p._id)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}

export default Projects;

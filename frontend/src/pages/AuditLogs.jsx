
import React, { useEffect, useState } from 'react';
import api from '../api';

function AuditLogs() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadLogs = async (currentPage) => {
    try {
      const res = await api.get('/audit', {
        params: {
          search: search,
          status: status,
          page: currentPage,
          limit: 10
        }
      });

      setList(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadLogs(page);
  }, [page, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadLogs(1);
  };

  return (
    <div className="card">
      <h3>Audit Logs</h3>

      <form className="form-row" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="DENIED">DENIED</option>
        </select>

        <button type="submit" className="btn">
          Filter
        </button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Details</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {list.map((log) => (
              <tr key={log._id}>
                <td style={{ fontSize: '12px' }}>
                  {new Date(log.createdAt).toLocaleString()}
                </td>

                <td>{log.userEmail}</td>
                <td><b>{log.action}</b></td>
                <td>{log.resource}</td>
                <td>{log.details}</td>

                <td>
                  <span className={
                    log.status === 'DENIED'
                      ? 'badge badge-red'
                      : 'badge badge-green'
                  }>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          className="btn btn-secondary btn-sm"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </button>

        <span>Page {page} of {totalPages}</span>

        <button
          className="btn btn-secondary btn-sm"
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
export default AuditLogs;
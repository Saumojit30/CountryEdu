import React, { useEffect, useState } from 'react';
import api from '../api';

function FinancePage({ user }) {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [title, setTitle] = useState('');
  const [type, setType] = useState('income');
  const [category, setCategory] = useState('Revenue');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  async function loadFinance(p = page) {
    try {
      const res = await api.get('/finance', {
        params: { search, type: typeFilter, page: p, limit: 5 }
      });
      setRecords(res.data.data);
      setSummary(res.data.summary);
      setTotalPages(res.data.totalPages);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Access denied');
    }
  }

  useEffect(() => {
    loadFinance(page);
  }, [page, typeFilter]);
  async function handleAdd(e) {
    e.preventDefault();
    try {
      await api.post('/finance', { title, type, category, amount, notes });
      setTitle('');
      setAmount('');
      setNotes('');
      loadFinance(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add record');
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete('/finance/' + id);
      loadFinance(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete record');
    }
  }

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-3">
        <div className="stat-card">
          <p>Total Income</p>
          <h2 style={{ color: '#16a34a' }}>₨ {summary.totalIncome}</h2>
        </div>
        <div className="stat-card">
          <p>Total Expense</p>
          <h2 style={{ color: '#dc2626' }}>₨ {summary.totalExpense}</h2>
        </div>
        <div className="stat-card">
          <p>Net Balance</p>
          <h2>₨ {summary.balance}</h2>
        </div>
      </div>

      <div className="card">
        <h3>Add Financial Record</h3>
        <form className="form-row" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button type="submit" className="btn">
            Save Entry
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Financial Records</h3>
        <form
          className="form-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadFinance(1);
          }}
        >
          <input
            type="text"
            placeholder="Search records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <button type="submit" className="btn">
            Search
          </button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Notes</th>
                {user.role === 'admin' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id}>
                  <td>{r.title}</td>
                  <td>
                    <span className={'badge ' + (r.type === 'income' ? 'badge-green' : 'badge-red')}>
                      {r.type}
                    </span>
                  </td>
                  <td>{r.category}</td>
                  <td>₨ {r.amount}</td>
                  <td>{r.notes}</td>
                  {user.role === 'admin' && (
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
export default FinancePage;

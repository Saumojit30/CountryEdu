import React, { useEffect, useState } from 'react';
import api from '../api';

function DocumentsPage({ user }) {
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const canUpload = user.role === 'admin' || user.role === 'manager';

  async function loadDocs(p = page) {
    try {
      const res = await api.get('/documents', {
        params: { search, category: categoryFilter, page: p, limit: 5 }
      });
      setDocs(res.data.data);
      setTotalPages(res.data.totalPages);
      setErrMsg('');
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Could not load documents');
    }
  }

  useEffect(() => {
    loadDocs(page);
  }, [page, categoryFilter]);

  async function handleUpload(e) {
    e.preventDefault();
    setMsg('');
    setErrMsg('');

    if (!file) {
      setErrMsg('Please choose a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title || file.name);
    formData.append('category', category);
    formData.append('file', file);

    try {
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setTitle('');
      setFile(null);
      setMsg('Document uploaded securely.');
      loadDocs(1);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Upload failed');
    }
  }

  async function handleDownload(doc) {
    try {
      const res = await api.get('/documents/' + doc._id + '/download', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setErrMsg('Download denied or failed.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete('/documents/' + id);
      loadDocs(page);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div>
      {canUpload && (
        <div className="card">
          <h3>Upload Confidential Business Document</h3>
          {msg && <div className="alert alert-success">{msg}</div>}
          {errMsg && <div className="alert alert-error">{errMsg}</div>}
          <form className="form-row" onSubmit={handleUpload}>
            <input
              type="text"
              placeholder="Document Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="general">General</option>
              <option value="hr">HR</option>
              <option value="finance">Finance (Restricted)</option>
              <option value="confidential">Confidential (Restricted)</option>
            </select>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <button type="submit" className="btn">
              Upload File
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Organization Documents</h3>
        {!canUpload && errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form
          className="form-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadDocs(1);
          }}
        >
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
            <option value="">All Accessible Categories</option>
            <option value="general">General</option>
            <option value="hr">HR</option>
            {canUpload && <option value="finance">Finance</option>}
            {canUpload && <option value="confidential">Confidential</option>}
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
                <th>File Name</th>
                <th>Category</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr>
                  <td colSpan="5">No documents uploaded yet.</td>
                </tr>
              ) : (
                docs.map((doc) => (
                  <tr key={doc._id}>
                    <td>{doc.title}</td>
                    <td>{doc.originalName}</td>
                    <td>
                      <span
                        className={
                          'badge ' +
                          (doc.category === 'confidential' || doc.category === 'finance'
                            ? 'badge-red'
                            : 'badge-blue')
                        }
                      >
                        {doc.category}
                      </span>
                    </td>
                    <td>{Math.round(doc.size / 1024)} KB</td>
                    <td>
                      <button className="btn btn-success btn-sm" onClick={() => handleDownload(doc)}>
                        Download
                      </button>
                      {user.role === 'admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc._id)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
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

export default DocumentsPage;

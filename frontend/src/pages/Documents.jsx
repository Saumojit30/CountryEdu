import React, { useEffect, useState } from 'react';
import api from '../api';

function Documents({ user }) {
  const [list, setList] = useState([]);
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
      setList(res.data.data);
      setTotalPages(res.data.totalPages);
      setErrMsg('');
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Could not load files');
    }
  }

  useEffect(() => {
    loadDocs(page);
  }, [page, categoryFilter]);

  async function uploadFile(e) {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    if (!file) return setErrMsg('Please choose a file');

    const formData = new FormData();
    formData.append('title', title || file.name);
    formData.append('category', category);
    formData.append('file', file);

    try {
      await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setTitle('');
      setFile(null);
      setMsg('File uploaded');
      loadDocs(1);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Upload failed');
    }
  }

  async function downloadFile(doc) {
    try {
      const res = await api.get('/documents/' + doc._id + '/download', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', doc.originalName);
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setErrMsg('Download blocked or failed');
    }
  }

  async function deleteDoc(id) {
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
          <h3>Upload Document</h3>
          {msg && <div className="alert alert-success">{msg}</div>}
          {errMsg && <div className="alert alert-error">{errMsg}</div>}
          <form className="form-row" onSubmit={uploadFile}>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="general">General</option>
              <option value="hr">HR</option>
              <option value="finance">Finance</option>
              <option value="confidential">Confidential</option>
            </select>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <button type="submit" className="btn">Upload</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Documents</h3>
        <form
          className="form-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadDocs(1);
          }}
        >
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            <option value="general">General</option>
            <option value="hr">HR</option>
            {canUpload && <option value="finance">Finance</option>}
            {canUpload && <option value="confidential">Confidential</option>}
          </select>
          <button type="submit" className="btn">Search</button>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>File</th>
                <th>Category</th>
                <th>Size</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan="5">No documents found</td></tr>
              ) : (
                list.map((doc) => (
                  <tr key={doc._id}>
                    <td>{doc.title}</td>
                    <td>{doc.originalName}</td>
                    <td>
                      <span className={'badge ' + (doc.category === 'confidential' || doc.category === 'finance' ? 'badge-red' : 'badge-blue')}>
                        {doc.category}
                      </span>
                    </td>
                    <td>{Math.round(doc.size / 1024)} KB</td>
                    <td>
                      <button className="btn btn-success btn-sm" onClick={() => downloadFile(doc)}>Download</button>
                      {user.role === 'admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => deleteDoc(doc._id)}>Delete</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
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

export default Documents;

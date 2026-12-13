import React, { useState, useEffect } from "react";
import api from "../api";
import AuditTable from "./AuditTable";

function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function loadData(p) {
    try {
      let res = await api.get("/audit", {
        params: {
          search: search,
          status: status,
          page: p,
          limit: 10,
        },
      });

      setLogs(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(function () {
    loadData(page);
  }, [page, status]);

  function searchLogs(e) {
    e.preventDefault();
    setPage(1);
    loadData(1);
  }

  return (
    <div className="card">
      <h3>Organization Audit Logs (Admin Only)</h3>

      <form className="form-row" onSubmit={searchLogs}>
        <input
          type="text"
          placeholder="Search email, action, or details..."
          value={search}
          onChange={function (e) {
            setSearch(e.target.value);
          }}
        />

        <select
          value={status}
          onChange={function (e) {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="DENIED">DENIED</option>
        </select>

        <button type="submit" className="btn">
          Filter Logs
        </button>
      </form>

      <AuditTable logs={logs} />

      <div className="pagination">
        <button
          className="btn btn-secondary btn-sm"
          disabled={page === 1}
          onClick={function () {
            setPage(page - 1);
          }}
        >
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button
          className="btn btn-secondary btn-sm"
          disabled={page === totalPages}
          onClick={function () {
            setPage(page + 1);
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
export default AuditLogsPage;
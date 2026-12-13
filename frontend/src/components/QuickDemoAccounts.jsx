
import React, { useEffect, useState } from "react";
import api from "../api";

function QuickDemoAccounts({ onSelect }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function getAccounts() {
    try {
      const res = await api.get("/auth/quick-accounts");
      const list = res.data || [];

      const companies = new Map();

      list.forEach((acc) => {
        const role = (acc.role || "").toLowerCase();

        if (!["owner", "admin", "manager", "company_admin"].includes(role)) {
          return;
        }

        const key = String(
          acc.organizationId || acc.orgName || acc.email
        ).toLowerCase();

        const old = companies.get(key);

        const priority = {
          owner: 1,
          admin: 2,
          company_admin: 2,
          manager: 3
        };

        if (!old || priority[role] < priority[old.role.toLowerCase()]) {
          companies.set(key, acc);
        }
      });

      setAccounts(Array.from(companies.values()));
    } catch (err) {
      console.log("Account loading error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getAccounts();
  }, []);

  function handleClick(acc) {
  const email = acc.email || "";

  onSelect(
    email,
    "",
    "Enter your password to login"
  );
}

  return (
    <div style={{
      background: "#fff",
      padding: "28px",
      borderRadius: "10px",
      border: "1px solid #e2e8f0",
      width: "100%",
      maxWidth: "420px",
      height: "430px",
      display: "flex",
      flexDirection: "column"
    }}>
      <h3 style={{ color: "#0f172a" }}>
        🏢 Quick Demo Accounts
      </h3>

      <p style={{ fontSize: "13px", color: "#64748b" }}>
        Select a company Owner / Admin account to login.
      </p>

      <div style={{
        flex: 1,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "8px"
      }}>
        {loading ? (
          <p>Loading accounts...</p>
        ) : accounts.length === 0 ? (
          <p>No company accounts found.</p>
        ) : (
          accounts.map((acc) => (
            <button
              key={acc._id}
              type="button"
              onClick={() => handleClick(acc)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px",
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                cursor: "pointer",
                textAlign: "left",
                color: "#1e293b"
              }}
            >
              <span>
                <strong>{acc.orgName || "Company"}</strong>
                <br />
                <small>{acc.email}</small>
              </span>

              <span className="badge badge-blue">
                {acc.role}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default QuickDemoAccounts;

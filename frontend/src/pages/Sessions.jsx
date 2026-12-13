import React, { useEffect, useState } from "react";
import api from "../api";
import SessionTable from "./SessionTable";

function Sessions({ user, onForceLogout }) {
  const [data, setData] = useState([]);
  const [type, setType] = useState("mine");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const result = await api.get("/sessions", {
        params: { scope: type },
      });

      setData(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadData();
  }, [type]);

  const deleteSession = async (id, current) => {
    try {
      await api.delete(`/sessions/${id}`);

      if (current) {
        onForceLogout();
        return;
      }

      setMessage("Session revoked");
      loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  const deleteAllSessions = async () => {
    try {
      await api.delete("/sessions/revoke-all");
      onForceLogout();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <h3>Active Sessions</h3>

        <div>
          {user.role === "admin" && (
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{ width: "auto", marginRight: 8 }}
            >
              <option value="mine">My Sessions</option>
              <option value="org">Company Sessions</option>
            </select>
          )}

          <button
            className="btn btn-danger btn-sm"
            onClick={deleteAllSessions}
          >
            Logout All Devices
          </button>
        </div>
      </div>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      <SessionTable
        sessions={data}
        user={user}
        onDelete={deleteSession}
      />
    </div>
  );
}

export default Sessions;
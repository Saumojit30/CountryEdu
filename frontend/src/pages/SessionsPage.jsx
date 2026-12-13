import { useEffect, useState } from "react";
import api from "../api";
import SessionList from "../pages/SessionList";

function SessionsPage({ user, onForceLogout }) {
  const [data, setData] = useState([]);
  const [scope, setScope] = useState("mine");
  const [msg, setMsg] = useState("");

  const fetchData = async () => {
    try {
      const res = await api.get("/sessions", {
        params: { scope },
      });
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    fetchData();
  }, [scope]);

  const handleRemove = async (id, current) => {
    try {
      await api.delete(`/sessions/${id}`);

      if (current) {
        onForceLogout();
        return;
      }

      setMsg("Session removed");
      fetchData();
    } catch (err) {
      setMsg("Error");
    }
  };

  const handleRemoveAll = async () => {
    try {
      await api.delete("/sessions/revoke-all");
      onForceLogout();
    } catch (err) {
      setMsg("Error");
    }
  };

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <h3>Sessions</h3>

        <div>
          {user.role === "admin" && (
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              style={{ width: "auto", marginRight: 8 }}
            >
              <option value="mine">My Sessions</option>
              <option value="org">All Sessions</option>
            </select>
          )}

          <button
            className="btn btn-danger btn-sm"
            onClick={handleRemoveAll}
          >
            Logout All
          </button>
        </div>
      </div>

      {msg && (
        <div className="alert alert-success">
          {msg}
        </div>
      )}

      <SessionList
        list={data}
        user={user}
        onRemove={handleRemove}
      />
    </div>
  );
}

export default SessionsPage;
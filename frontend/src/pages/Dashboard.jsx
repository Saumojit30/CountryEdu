
import React, { useEffect, useState } from "react";
import api from "../api";

function Dashboard({ user, org }) {
  const [data, setData] = useState({
    employees: 0,
    projects: 0,
    documents: 0
  });

  const [members, setMembers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [message, setMessage] = useState("");

  async function getDetails() {
    try {
      const a = await api.get("/employees?limit=1");
      const b = await api.get("/projects?limit=1");
      const c = await api.get("/documents?limit=1");

      setData({
        employees: a.data.total,
        projects: b.data.total,
        documents: c.data.total
      });

      if (user.role === "admin" || user.role === "manager") {
        const result = await api.get("/auth/users");
        setMembers(result.data);
      }
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getDetails();
  }, []);

  async function saveMember(e) {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/auth/users", {
        name: name,
        email: email,
        password: password,
        role: role
      });

      setName("");
      setEmail("");
      setPassword("");
      setMessage("User added");

      getDetails();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error");
    }
  }

  async function updateMember(id, value) {
    try {
      await api.put("/auth/users/" + id + "/role", {
        role: value
      });

      setMessage("Role changed");
      getDetails();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error");
    }
  }

  return (
    <div>
      <div className="card">
        <h3>Hello, {user.name}</h3>
        <p>
          <b>Company:</b> {org?.name} |
          <b> Org ID:</b> <code>{user.organizationId}</code> |
          <b> Role:</b>{" "}
          <span className="badge badge-blue">{user.role}</span>
        </p>
      </div>

      <div className="grid-3">
        <div className="stat-card">
          <p>Employees</p>
          <h2>{data.employees}</h2>
        </div>

        <div className="stat-card">
          <p>Projects</p>
          <h2>{data.projects}</h2>
        </div>

        <div className="stat-card">
          <p>Documents</p>
          <h2>{data.documents}</h2>
        </div>
      </div>

      {user.role === "admin" && (
        <div className="card">
          <h3>Add Team Member</h3>

          {message && (
            <div className="alert alert-success">{message}</div>
          )}

          <form className="form-row" onSubmit={saveMember}>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>

            <button type="submit" className="btn">
              Add
            </button>
          </form>
        </div>
      )}

      {(user.role === "admin" || user.role === "manager") && (
        <div className="card">
          <h3>Team Members</h3>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  {user.role === "admin" && <th>Update Role</th>}
                </tr>
              </thead>

              <tbody>
                {members.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>
                      <span className="badge badge-blue">
                        {item.role}
                      </span>
                    </td>

                    {user.role === "admin" && (
                      <td>
                        <select
                          value={item.role}
                          onChange={(e) =>
                            updateMember(item._id, e.target.value)
                          }
                          style={{ width: "auto" }}
                        >
                          <option value="employee">employee</option>
                          <option value="manager">manager</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
export default Dashboard;

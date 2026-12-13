import React from "react";

function AuditTable(props) {
  return (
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
          {props.logs.map(function (log) {
            return (
              <tr key={log._id}>
                <td style={{ fontSize: "12px" }}>
                  {new Date(log.createdAt).toLocaleString()}
                </td>

                <td>{log.userEmail}</td>
                <td>{log.action}</td>
                <td>{log.resource}</td>
                <td>{log.details}</td>

                <td>
                  <span
                    className={
                      log.status === "DENIED"
                        ? "badge badge-red"
                        : "badge badge-green"
                    }
                  >
                    {log.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AuditTable;
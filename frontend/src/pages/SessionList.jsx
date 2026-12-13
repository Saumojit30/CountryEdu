function SessionList({ list, user, onRemove }) {
  const getText = (item) => {
    if (item.isRevoked) {
      return (
        <span className="badge badge-red">
          Revoked
        </span>
      );
    }

    if (item.isCurrent) {
      return (
        <span className="badge badge-green">
          Current
        </span>
      );
    }

    return (
      <span className="badge badge-blue">
        Active
      </span>
    );
  };

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Browser</th>
            <th>Last Active</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {list.map((item) => (
            <tr key={item._id}>
              <td>
                {item.user
                  ? item.user.email
                  : user.email}
              </td>

              <td
                style={{
                  maxWidth: 280,
                  fontSize: 12,
                }}
              >
                {item.userAgent}
              </td>

              <td>
                {new Date(
                  item.lastActiveAt
                ).toLocaleString()}
              </td>

              <td>{getText(item)}</td>

              <td>
                {!item.isRevoked && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      onRemove(
                        item._id,
                        item.isCurrent
                      )
                    }
                  >
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SessionList;
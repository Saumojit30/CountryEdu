
import React from 'react';

function Sidebar({ user, org, currentPage, setCurrentPage, onLogout }) {
  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'employees', label: 'Employees', icon: '👥' },
    { id: 'projects', label: 'Projects', icon: '📁' },
    { id: 'finance', label: 'Finance', icon: '💰', roles: ['admin', 'manager'] },
    { id: 'documents', label: 'Documents', icon: '📄' },
    { id: 'sessions', label: 'Sessions', icon: '🔑' },
    { id: 'audit', label: 'Audit Logs', icon: '📋', roles: ['admin'] },
    { id: 'security', label: 'Security Test', icon: '🛡️' }
  ];

  return (
    <>
      <style>{`
        .sidebar {
          width: 245px;
          min-width: 245px;
          min-height: 100vh;
          padding: 20px 14px;
          background: #172554;
          display: flex;
          flex-direction: column;
          color: white;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .side-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #d1d5db;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
        }

        .side-btn:hover {
          background: #2563eb;
          color: white;
        }

        .side-btn.active {
          background: #2563eb;
          color: white;
          font-weight: bold;
        }

        .side-logout {
          margin-top: auto;
          width: 100%;
          padding: 11px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          font-weight: bold;
        }

        @media(max-width: 700px) {
          .sidebar {
            width: 100%;
            min-width: 100%;
            min-height: auto;
          }
        }
      `}</style>

      <aside className="sidebar">
        <div>
          <h2 style={{ fontSize: '19px' }}>🏢 Company Portal</h2>

          {org && (
            <p style={{ fontSize: '13px', color: '#9ec5fe' }}>
              {org.name}
            </p>
          )}

          <div style={{
            background: '#2c3e50',
            padding: '12px',
            borderRadius: '7px',
            marginBottom: '20px'
          }}>
            <p>👤 {user?.name}</p>
            <span className="badge badge-blue">{user?.role}</span>
          </div>
        </div>

        <div className="sidebar-menu">
          {links.map(item => {
            if (item.roles && !item.roles.includes(user?.role)) {
              return null;
            }

            return (
              <button
                key={item.id}
                className={`side-btn ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button className="side-logout" onClick={onLogout}>
          🚪 Logout
        </button>
      </aside>
    </>
  );
}

export default Sidebar;

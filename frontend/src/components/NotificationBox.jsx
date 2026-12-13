import React from 'react';

function NotificationBox({ notifications, onClear }) {
  if (!notifications || notifications.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        backgroundColor: '#fffbeb',
        border: '1px solid #fcd34d',
        padding: '12px 16px',
        borderRadius: '8px',
        marginBottom: '18px',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <strong style={{ color: '#92400e', fontSize: '14px' }}>
          🔔 Live Organization Notifications (Socket.IO)
        </strong>
        <button className="btn btn-secondary btn-sm" onClick={onClear}>
          Clear
        </button>
      </div>
      {notifications.map((n, index) => (
        <div
          key={n.id || index}
          style={{
            fontSize: '13px',
            padding: '5px 0',
            borderBottom: index === notifications.length - 1 ? 'none' : '1px dashed #fde68a'
          }}
        >
          <strong>[{n.title}]</strong> {n.message}{' '}
          <span style={{ color: '#64748b', fontSize: '12px' }}>
            ({new Date(n.createdAt).toLocaleTimeString()})
          </span>
        </div>
      ))}
    </div>
  );
}

export default NotificationBox;

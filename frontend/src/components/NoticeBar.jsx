import React from 'react';

function NoticeBar({ list, onClear }) {
  if (!list || list.length === 0) return null;

  return (
    <div
      style={{
        backgroundColor: '#fff8e1',
        border: '1px solid #ffe082',
        padding: '12px 16px',
        borderRadius: '8px',
        marginBottom: '18px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <strong style={{ color: '#795548', fontSize: '14px' }}>Live Notifications</strong>
        <button className="btn btn-secondary btn-sm" onClick={onClear}>
          Clear
        </button>
      </div>
      {list.map((n, i) => (
        <div
          key={n.id || i}
          style={{
            fontSize: '13px',
            padding: '4px 0',
            borderBottom: i === list.length - 1 ? 'none' : '1px dashed #ffe082'
          }}
        >
          <b>[{n.title}]</b> {n.message}{' '}
          <span style={{ color: '#666', fontSize: '12px' }}>
            ({new Date(n.createdAt).toLocaleTimeString()})
          </span>
        </div>
      ))}
    </div>
  );
}

export default NoticeBar;

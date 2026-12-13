
// import React from 'react';

// function Navbar({ user, org, currentPage, setCurrentPage, onLogout }) {
//   const pages = [
//     { id: 'dashboard', name: 'Dashboard', icon: '📊' },
//     { id: 'employees', name: 'Employees', icon: '👥' },
//     { id: 'projects', name: 'Projects', icon: '📁' },
//     { id: 'finance', name: 'Finance', icon: '💰', roles: ['admin', 'manager'] },
//     { id: 'documents', name: 'Documents', icon: '📄' },
//     { id: 'sessions', name: 'Sessions', icon: '🔑' },
//     { id: 'audit', name: 'Audit Logs', icon: '📋', roles: ['admin'] },
//     { id: 'security', name: 'Security Test', icon: '🛡️' }
//   ];

//   return (
//     <aside style={{
//       width: '220px',
//       minWidth: '220px',
//       height: '100vh',
//       background: '#1e2b3a',
//       color: 'white',
//       padding: '16px 10px',
//       boxSizing: 'border-box',
//       position: 'sticky',
//       top: 0,
//       overflowY: 'auto'
//     }}>

//       <h2 style={{ fontSize: '19px', marginBottom: '5px' }}>
//         🏢 Company Portal
//       </h2>

//       <p style={{ color: '#9ec5fe', fontSize: '13px' }}>
//         {org?.name}
//       </p>

//       <div style={{
//         background: '#2c3e50',
//         padding: '12px',
//         borderRadius: '7px',
//         margin: '18px 0'
//       }}>
//         <p style={{ fontSize: '14px', fontWeight: 'bold' }}>
//           👤 {user?.name || user?.email}
//         </p>
//         <span className="badge badge-blue">{user?.role}</span>
//       </div>

//       {pages.map((item) => {
//         if (item.roles && !item.roles.includes(user?.role)) return null;

//         return (
//           <button
//             type="button"
//             key={item.id}
//             onClick={() => setCurrentPage(item.id)}
//             style={{
//               width: '100%',
//               display: 'flex',
//               alignItems: 'center',
//               gap: '12px',
//               padding: '11px',
//               marginBottom: '5px',
//               border: 'none',
//               borderRadius: '6px',
//               cursor: 'pointer',
//               background: currentPage === item.id ? '#2563eb' : 'transparent',
//               color: 'white',
//               fontSize: '14px',
//               textAlign: 'left'
//             }}
//           >
//             <span>{item.icon}</span>
//             {item.name}
//           </button>
//         );
//       })}

//       <button
//         type="button"
//         onClick={onLogout}
//         style={{
//           width: '100%',
//           padding: '11px',
//           marginTop: '15px',
//           background: '#dc3545',
//           color: 'white',
//           border: 'none',
//           borderRadius: '6px',
//           cursor: 'pointer',
//           fontWeight: 'bold'
//         }}
//       >
//         🚪 Logout
//       </button>

//     </aside>
//   );
// }

// export default Navbar;

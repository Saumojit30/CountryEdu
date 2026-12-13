
// import { useState } from 'react';
// import LoginPage from './pages/LoginPage';
// import RegisterPage from './pages/RegisterPage';
// import QuickDemoAccounts from './components/QuickDemoAccounts';

// function Login({ onLoginSuccess }) {
//   const [register, setRegister] = useState(false);
//   const [demo, setDemo] = useState(null);

//   if (register) {
//     return (
//       <div style={{ padding: '40px 16px' }}>
//         <RegisterPage
//           onLoginSuccess={onLoginSuccess}
//           goToLogin={() => setRegister(false)}
//         />
//       </div>
//     );
//   }

//   return (
//     <div style={{
//       display: 'flex',
//       flexWrap: 'wrap',
//       justifyContent: 'center',
//       alignItems: 'flex-start',
//       gap: 24,
//       maxWidth: 920,
//       margin: '50px auto',
//       padding: '0 16px'
//     }}>
//       <LoginPage
//         onLoginSuccess={onLoginSuccess}
//         goToRegister={() => setRegister(true)}
//         demoUser={demo}
//       />

//       <QuickDemoAccounts
//         onSelect={(email, password, info) => {
//           setDemo({
//             email,
//             password,
//             info,
//             time: Date.now()
//           });
//         }}
//       />
//     </div>
//   );
// }

// export default Login;

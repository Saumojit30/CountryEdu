
// import { useEffect, useState } from 'react';
// import api from './api';

// function UseAuth() {
//   const [user, setUser] = useState(null);
//   const [org, setOrg] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const token = localStorage.getItem('accessToken');

//     if (token) {
//       api.get('/auth/me')
//         .then((res) => {
//           setUser(res.data.user);
//           setOrg(res.data.organization);
//         })
//         .catch(() => {
//           localStorage.clear();
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       setLoading(false);
//     }
//   }, []);

//   const login = (data) => {
//     localStorage.setItem('accessToken', data.accessToken);
//     localStorage.setItem('refreshToken', data.refreshToken);

//     setUser(data.user);
//     setOrg(data.organization);
//   };

//   const logout = async () => {
//     try {
//       await api.post('/auth/logout');
//     } catch (error) {
//       console.log(error);
//     }

//     localStorage.clear();
//     setUser(null);
//     setOrg(null);
//   };

//   return { user, org, loading, login, logout };
// }

// export default UseAuth;

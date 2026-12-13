
import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import QuickDemoAccounts from "./components/QuickDemoAccounts";

const wrapStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: 24,
  margin: "50px auto",
  maxWidth: 920,
};

export default function AuthScreen({ setUser, setOrg }) {
  const [register, setRegister] = useState(false);
  const [demoUser, setDemoUser] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const loginSuccess = (data) => {
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    setUser(data.user);
    setOrg(data.organization);
  };

  function registrationDone() {
    setRegister(false);
    setRefresh(refresh + 1);
  }

  if (register) {
    return (
      <RegisterPage
        onLoginSuccess={registrationDone}
        goToLogin={() => setRegister(false)}
      />
    );
  }

  return (
    <div style={wrapStyle}>
      <LoginPage
        onLoginSuccess={loginSuccess}
        goToRegister={() => setRegister(true)}
        demoUser={demoUser}
      />

      <QuickDemoAccounts
        refresh={refresh}
        onSelect={(email, password, info) => {
          setDemoUser({
            email,
            password,
            info,
            time: Date.now(),
          });
        }}
      />
    </div>
  );
}

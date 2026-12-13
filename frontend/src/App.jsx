import { useState } from "react";
import SessionCheck from "./SessionCheck";
import AuthScreen from "./AuthScreen";
import MainLayout from "./components/MainLayout";
export default function App() {
  const [user, setUser] = useState(null);
  const [org, setOrg] = useState(null);

  if (user) {
    return (
      <MainLayout
        user={user}
        org={org}
        onLogout={() => {localStorage.clear();setUser(null);  setOrg(null);}}  /> );
  }
  return (
    <SessionCheck setUser={setUser}setOrg={setOrg}>
      <AuthScreen setUser={setUser} setOrg={setOrg} />
    </SessionCheck>
  );
}
import { useEffect, useState } from "react";
import api from "./api";

const textStyle = {
  textAlign: "center",
  marginTop: 80,
};

export default function SessionCheck({
  children,
  setUser,
  setOrg,
}) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
        setOrg(res.data.organization);
      })
      .catch(() => {
        localStorage.clear();
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p style={textStyle}>Loading...</p>;
  }

  return children;
}
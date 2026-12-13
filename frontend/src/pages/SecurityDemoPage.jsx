import { useEffect, useState } from "react";
import api from "../api";

import ResultBox from "../pages/ResultBox";

function SecurityDemoPage({ user, org }) {
  const [info, setInfo] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getInfo();
  }, []);

  const getInfo = async () => {
    try {
      const res = await api.get("/auth/demo-targets");
      setInfo(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const saveResult = (name, status, data) => {
    setResult({
      name,
      status,
      data,
    });
  };

  const checkQuery = async () => {
    const id =
      info?.otherOrgId ||
      "64f000000000000000000000";

    try {
      const res = await api.get(
        "/employees?organizationId=" + id
      );

      saveResult("Query Check", res.status, res.data);
    } catch (err) {
      saveResult(
        "Query Check",
        err.response?.status,
        err.response?.data
      );
    }
  };

  const checkBody = async () => {
    const id =
      info?.otherOrgId ||
      "64f000000000000000000000";

    try {
      const res = await api.post("/employees", {
        organizationId: id,
        name: "Test User",
        email: "test@test.com",
      });

      saveResult("Body Check", res.status, res.data);
    } catch (err) {
      saveResult(
        "Body Check",
        err.response?.status,
        err.response?.data
      );
    }
  };

  const checkId = async () => {
    if (!info?.otherEmployeeId) {
      saveResult("ID Check", "N/A", {
        message: "Employee not found",
      });
      return;
    }

    try {
      const res = await api.get(
        "/employees/" + info.otherEmployeeId
      );

      saveResult("ID Check", res.status, res.data);
    } catch (err) {
      saveResult(
        "ID Check",
        err.response?.status,
        err.response?.data
      );
    }
  };

  return (
    <div className="card">
      <h3>Security Test</h3>

      <p>
        Company: <strong>{org?.name}</strong>
      </p>

      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <button
          className="btn btn-danger"
          onClick={checkQuery}
        >
          Query Test
        </button>

        <button
          className="btn btn-danger"
          onClick={checkBody}
        >
          Body Test
        </button>

        <button
          className="btn btn-danger"
          onClick={checkId}
        >
          ID Test
        </button>
      </div>

      <ResultBox result={result} />
    </div>
  );
}

export default SecurityDemoPage;
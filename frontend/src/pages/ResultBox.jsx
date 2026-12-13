function ResultBox({ result }) {
  if (!result) {
    return null;
  }

  return (
    <div className="demo-box">
      <p>
        <strong>Request:</strong> {result.attack}
      </p>

      <p style={{ marginTop: "6px" }}>
        <strong>Result:</strong> {result.status}
      </p>

      <div className="code-block">
        {JSON.stringify(result.data, null, 2)}
      </div>

      <p
        style={{
          marginTop: "8px",
          fontSize: "13px",
          color: "#166534",
        }}
      >
        Request checked and saved in logs.
      </p>
    </div>
  );
}

export default ResultBox;
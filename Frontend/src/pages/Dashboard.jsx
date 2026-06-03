// src/pages/Dashboard.jsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const userName =
    localStorage.getItem("user_name") || "User";

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get(
        "/analytics/dashboard"
      );

      setData(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_id");

    window.location.href = "/";
  };

  if (loading) {
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
        }}
      >
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1>
            Welcome back, {userName} 👋
          </h1>

          <p>
            Track your habits and stay
            consistent.
          </p>
        </div>

        <button
          onClick={logout}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* STATS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: "20px",
          marginBottom: "40px",
        }}
      >
        <div
          style={cardStyle}
        >
          <h3>Total Habits</h3>
          <h1>{data.total_habits}</h1>
        </div>

        <div
          style={cardStyle}
        >
          <h3>Total Logs</h3>
          <h1>{data.total_logs}</h1>
        </div>

        <div
          style={cardStyle}
        >
          <h3>Completed Logs</h3>
          <h1>{data.completed_logs}</h1>
        </div>

        <div
          style={cardStyle}
        >
          <h3>Success Rate</h3>
          <h1>
            {data.success_rate}%
          </h1>
        </div>
      </div>

      {/* BEST HABIT */}

      <div
        style={{
          ...cardStyle,
          marginBottom: "30px",
        }}
      >
        <h2>🏆 Best Habit</h2>

        <p>
          <strong>
            {data.best_habit || "No Data"}
          </strong>
        </p>

        <p>
          Success Rate:{" "}
          {data.best_success_rate}%
        </p>
      </div>

      {/* QUICK ACTIONS */}

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
        }}
      >
        <Link
          to="/habits"
          style={buttonStyle}
        >
          Manage Habits
        </Link>

        <Link
          to="/logs"
          style={buttonStyle}
        >
          Habit Logs
        </Link>

        <Link
          to="/analytics"
          style={buttonStyle}
        >
          Analytics
        </Link>

        <Link
          to="/reports"
          style={buttonStyle}
        >
          AI Reports
        </Link>
      </div>
    </div>
  );
}

const cardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow:
    "0 2px 10px rgba(0,0,0,0.1)",
};

const buttonStyle = {
  padding: "12px 20px",
  textDecoration: "none",
  background: "#2563eb",
  color: "white",
  borderRadius: "8px",
};

export default Dashboard;
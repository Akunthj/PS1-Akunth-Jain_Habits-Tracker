// src/pages/Analytics.jsx

import { useEffect, useState } from "react";
import api from "../api/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function Analytics() {
  const [dashboard, setDashboard] =
    useState(null);

  const [habits, setHabits] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics =
    async () => {
      try {
        const dashboardRes =
          await api.get(
            "/analytics/dashboard"
          );

        const habitsRes =
          await api.get(
            "/analytics/habits"
          );

        setDashboard(
          dashboardRes.data
        );

        setHabits(
          habitsRes.data.result
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  if (loading) {
    return (
      <div
        style={{
          padding: "30px",
        }}
      >
        Loading analytics...
      </div>
    );
  }

  const pieData = [
    {
      name: "Completed",
      value:
        dashboard.completed_logs,
    },
    {
      name: "Remaining",
      value:
        dashboard.total_logs -
        dashboard.completed_logs,
    },
  ];

  const COLORS = [
    "#10b981",
    "#ef4444",
  ];

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1300px",
        margin: "0 auto",
      }}
    >
      <h1
        style={{
          marginBottom: "25px",
        }}
      >
        📈 Analytics
      </h1>

      {/* TOP CARDS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        <Card
          title="Success Rate"
          value={`${dashboard.best_success_rate}%`}
        />

        <Card
          title="Total Habits"
          value={
            dashboard.total_habits
          }
        />

        <Card
          title="Completed Logs"
          value={
            dashboard.completed_logs
          }
        />

        <Card
          title="Best Habit"
          value={
            dashboard.best_habit ||
            "N/A"
          }
        />
      </div>

      {/* BAR CHART */}

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "30px",
        }}
      >
        <h2>
          Habit Success Rates
        </h2>

        <div
          style={{
            width: "100%",
            height: "350px",
          }}
        >
          <ResponsiveContainer>
            <BarChart
              data={habits}
            >
              <XAxis
                dataKey="habit"
              />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="success_rate"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PIE CHART */}

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2>
          Completion Distribution
        </h2>

        <div
          style={{
            width: "100%",
            height: "350px",
          }}
        >
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={120}
                label
              >
                {pieData.map(
                  (
                    entry,
                    index
                  ) => (
                    <Cell
                      key={index}
                      fill={
                        COLORS[
                          index %
                            COLORS.length
                        ]
                      }
                    />
                  )
                )}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABLE */}

      <div
        style={{
          background: "white",
          marginTop: "30px",
          padding: "20px",
          borderRadius: "12px",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2>
          Habit Breakdown
        </h2>

        <table
          style={{
            width: "100%",
            marginTop: "15px",
            borderCollapse:
              "collapse",
          }}
        >
          <thead>
            <tr>
              <th
                style={
                  tableHeader
                }
              >
                Habit
              </th>

              <th
                style={
                  tableHeader
                }
              >
                Completed
              </th>

              <th
                style={
                  tableHeader
                }
              >
                Total Logs
              </th>

              <th
                style={
                  tableHeader
                }
              >
                Success Rate
              </th>
            </tr>
          </thead>

          <tbody>
            {habits.map(
              (habit) => (
                <tr
                  key={
                    habit.habit_id
                  }
                >
                  <td
                    style={
                      tableCell
                    }
                  >
                    {
                      habit.habit
                    }
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    {
                      habit.completed
                    }
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    {
                      habit.total_logs
                    }
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    {
                      habit.success_rate
                    }
                    %
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({
  title,
  value,
}) {
  return (
    <div
      style={{
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow:
          "0 2px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h3>{title}</h3>

      <h1>{value}</h1>
    </div>
  );
}

const tableHeader = {
  textAlign: "left",
  padding: "12px",
  borderBottom:
    "1px solid #ddd",
};

const tableCell = {
  padding: "12px",
  borderBottom:
    "1px solid #eee",
};

export default Analytics;
// src/pages/Logs.jsx

import { useEffect, useState } from "react";
import api from "../api/api";

function Logs() {
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);

  const [habitId, setHabitId] = useState("");
  const [date, setDate] = useState("");
  const [completed, setCompleted] =
    useState(true);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const habitsResponse =
        await api.get("/habits");

      const logsResponse =
        await api.get("/logs");

      setHabits(
        habitsResponse.data.habits
      );

      setLogs(logsResponse.data.logs);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLog = async (
    e
  ) => {
    e.preventDefault();

    try {
      await api.post("/logs", {
        habit_id: Number(habitId),
        date,
        completed,
      });

      setHabitId("");
      setDate("");
      setCompleted(true);

      fetchData();
    } catch (error) {
      alert(
        error.response?.data
          ?.detail ||
          "Failed to create log"
      );
    }
  };

  const handleToggleLog =
    async (log) => {
      try {
        await api.put(
          `/logs/${log.id}`,
          {
            completed:
              !log.completed,
          }
        );

        fetchData();
      } catch (error) {
        console.error(error);
      }
    };

  const getHabitTitle = (
    habitId
  ) => {
    const habit = habits.find(
      (h) => h.id === habitId
    );

    return habit
      ? habit.title
      : "Unknown Habit";
  };

  if (loading) {
    return (
      <div
        style={{
          padding: "30px",
        }}
      >
        Loading logs...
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
      <h1
        style={{
          marginBottom: "20px",
        }}
      >
        📝 Habit Logs
      </h1>

      {/* CREATE LOG */}

      <form
        onSubmit={handleCreateLog}
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "30px",
        }}
      >
        <h2>Create Log</h2>

        <select
          value={habitId}
          onChange={(e) =>
            setHabitId(
              e.target.value
            )
          }
          required
          style={inputStyle}
        >
          <option value="">
            Select Habit
          </option>

          {habits.map((habit) => (
            <option
              key={habit.id}
              value={habit.id}
            >
              {habit.title}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) =>
            setDate(
              e.target.value
            )
          }
          required
          style={inputStyle}
        />

        <label
          style={{
            display: "block",
            marginBottom: "15px",
          }}
        >
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) =>
              setCompleted(
                e.target.checked
              )
            }
          />{" "}
          Completed
        </label>

        <button
          type="submit"
          style={buttonStyle}
        >
          Add Log
        </button>
      </form>

      {/* LOGS TABLE */}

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
          All Habit Logs
        </h2>

        {logs.length === 0 ? (
          <p>
            No logs available.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              marginTop: "20px",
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
                  Date
                </th>

                <th
                  style={
                    tableHeader
                  }
                >
                  Status
                </th>

                <th
                  style={
                    tableHeader
                  }
                >
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                >
                  <td
                    style={
                      tableCell
                    }
                  >
                    {getHabitTitle(
                      log.habit_id
                    )}
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    {log.date}
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    {log.completed
                      ? "✅ Completed"
                      : "❌ Missed"}
                  </td>

                  <td
                    style={
                      tableCell
                    }
                  >
                    <button
                      onClick={() =>
                        handleToggleLog(
                          log
                        )
                      }
                      style={{
                        ...buttonStyle,
                        background:
                          "#f59e0b",
                      }}
                    >
                      Toggle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  marginBottom: "15px",
};

const buttonStyle = {
  padding: "10px 20px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  background: "#2563eb",
  color: "white",
};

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

export default Logs;
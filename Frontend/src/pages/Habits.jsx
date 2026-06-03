// src/pages/Habits.jsx

import { useEffect, useState } from "react";
import api from "../api/api";

function Habits() {
  const [habits, setHabits] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] =
    useState("");
  const [targetDays, setTargetDays] =
    useState("");

  const [editingHabit, setEditingHabit] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await api.get(
        "/habits"
      );

      setHabits(response.data.habits);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setTargetDays("");
    setEditingHabit(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingHabit) {
        await api.put(
          `/habits/${editingHabit.id}`,
          {
            title,
            description,
            target_days_per_week:
              Number(targetDays),
          }
        );
      } else {
        await api.post("/habits", {
          title,
          description,
          target_days_per_week:
            Number(targetDays),
        });
      }

      resetForm();
      fetchHabits();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.detail ||
          "Something went wrong"
      );
    }
  };

  const handleEdit = (habit) => {
    setEditingHabit(habit);

    setTitle(habit.title);
    setDescription(
      habit.description || ""
    );

    setTargetDays(
      habit.target_days_per_week
    );
  };

  const handleDelete = async (
    habitId
  ) => {
    const confirmDelete =
      window.confirm(
        "Delete this habit?"
      );

    if (!confirmDelete) return;

    try {
      await api.delete(
        `/habits/${habitId}`
      );

      fetchHabits();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          padding: "30px",
        }}
      >
        Loading habits...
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
        🎯 Habits
      </h1>

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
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
          {editingHabit
            ? "Edit Habit"
            : "Create Habit"}
        </h2>

        <input
          type="text"
          placeholder="Habit Title"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
          required
          style={inputStyle}
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          style={{
            ...inputStyle,
            minHeight: "100px",
          }}
        />

        <input
          type="number"
          placeholder="Target Days Per Week"
          min="1"
          max="7"
          value={targetDays}
          onChange={(e) =>
            setTargetDays(
              e.target.value
            )
          }
          required
          style={inputStyle}
        />

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >
          <button
            type="submit"
            style={buttonStyle}
          >
            {editingHabit
              ? "Update Habit"
              : "Create Habit"}
          </button>

          {editingHabit && (
            <button
              type="button"
              onClick={resetForm}
              style={{
                ...buttonStyle,
                background:
                  "#6b7280",
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* HABIT LIST */}

      <div
        style={{
          display: "grid",
          gap: "15px",
        }}
      >
        {habits.length === 0 && (
          <p>
            No habits found.
          </p>
        )}

        {habits.map((habit) => (
          <div
            key={habit.id}
            style={{
              background:
                "white",
              padding: "20px",
              borderRadius:
                "12px",
              boxShadow:
                "0 2px 10px rgba(0,0,0,0.1)",
            }}
          >
            <h3>
              {habit.title}
            </h3>

            <p>
              {
                habit.description
              }
            </p>

            <p>
              Target Days:
              {" "}
              {
                habit.target_days_per_week
              }
            </p>

            <div
              style={{
                display:
                  "flex",
                gap: "10px",
                marginTop:
                  "10px",
              }}
            >
              <button
                onClick={() =>
                  handleEdit(
                    habit
                  )
                }
                style={{
                  ...buttonStyle,
                  background:
                    "#f59e0b",
                }}
              >
                Edit
              </button>

              <button
                onClick={() =>
                  handleDelete(
                    habit.id
                  )
                }
                style={{
                  ...buttonStyle,
                  background:
                    "#dc2626",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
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
  cursor: "pointer",
  color: "white",
  background: "#2563eb",
  borderRadius: "8px",
};

export default Habits;
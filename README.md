# 🎯 AI Habit Tracker

An AI-powered Habit Tracking Web Application built with **FastAPI**, **React**, **JWT Authentication**, and **Google Gemini AI**.

Users can create habits, track daily progress, analyze consistency, view habit statistics, and generate personalized AI-powered habit reports.

---

## 🚀 Features

### 🔐 Authentication

- User Registration
- User Login
- JWT Authentication
- Protected Routes
- Secure Password Hashing using bcrypt

---

### 🎯 Habit Management

- Create Habit
- View All Habits
- Update Habit
- Delete Habit

Each habit contains:

- Title
- Description
- Target Days Per Week

---

### 📝 Habit Logging

Users can:

- Mark habits as completed
- Track habits daily
- View all logs
- Update existing logs

---

### 📊 Analytics Dashboard

Provides:

- Total Habits
- Total Logs
- Completed Logs
- Overall Success Rate
- Best Performing Habit

---

### 📈 Habit Analytics

Per-habit statistics:

- Completion Count
- Total Logs
- Success Rate

Visualized using:

- Bar Charts
- Pie Charts

Built with Recharts.

---

### 🤖 AI Habit Reports

Uses Google Gemini AI to generate personalized reports based on user activity.

The AI analyzes:

- Habit consistency
- Success rates
- Strong habits
- Weak habits
- Improvement suggestions

Example:

> Reading is your strongest habit with a 92% completion rate. Gym consistency drops significantly on Mondays. Consider scheduling workouts later in the day.

---

## 🏗️ Tech Stack

### Backend

- FastAPI
- SQLAlchemy
- SQLite
- JWT Authentication
- Passlib (bcrypt)
- Google Gemini AI

### Frontend

- React
- Vite
- Axios
- React Router DOM
- Recharts

---

## 📂 Project Structure

```text
Habits_Tracker
│
├── Backend
│   ├── database.py
│   ├── main.py
│   ├── requirements.txt
│   └── habit_tracker.db
│
├── Frontend
│   ├── src
│   │   ├── api
│   │   ├── components
│   │   ├── pages
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/your-username/ai-habit-tracker.git

cd ai-habit-tracker
```

---

## Backend Setup

### Create Virtual Environment

```bash
python -m venv venv
```

Activate:

Windows:

```bash
venv\Scripts\activate
```

Mac/Linux:

```bash
source venv/bin/activate
```

---

### Install Dependencies

```bash
pip install -r requirements.txt
```

---

### Run Backend

```bash
uvicorn main:app --reload
```

Backend runs at:

```text
http://127.0.0.1:8000
```

Swagger Documentation:

```text
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

Navigate to frontend:

```bash
cd Frontend
```

Install packages:

```bash
npm install
```

Install required libraries:

```bash
npm install axios react-router-dom recharts
```

Run:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## Environment Variables

Create a `.env` file:

```env
SECRET_KEY=your_jwt_secret_key

GEMINI_API_KEY=your_gemini_api_key
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|----------|-------------|-------------|
| POST | /auth/register | Register User |
| POST | /auth/login | Login User |

---

### Habits

| Method | Endpoint |
|----------|------------|
| POST | /habits |
| GET | /habits |
| GET | /habits/{habit_id} |
| PUT | /habits/{habit_id} |
| DELETE | /habits/{habit_id} |

---

### Habit Logs

| Method | Endpoint |
|----------|------------|
| POST | /logs |
| GET | /logs |
| GET | /logs/{habit_id} |
| PUT | /logs/{log_id} |

---

### Analytics

| Method | Endpoint |
|----------|------------|
| GET | /analytics/dashboard |
| GET | /analytics/habits |
| GET | /analytics/streak/{habit_id} |

---

### AI Reports

| Method | Endpoint |
|----------|------------|
| POST | /reports/generate |
| GET | /reports |

---

## Future Improvements

- Docker Support
- PostgreSQL Integration
- Email Reminders
- Weekly AI Reports
- Habit Categories
- Dark Mode
- Deployment on Render/Vercel

---


## Learning Outcomes

This project helped me learn:

- FastAPI Backend Development
- JWT Authentication
- REST API Design
- SQLAlchemy ORM
- React Development
- State Management
- Data Visualization
- AI Integration using Google Gemini
- Full Stack Application Development

---

## Author

**Akunth Jain**

Built as a Full Stack Development project using FastAPI, React, and AI.

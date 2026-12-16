# 📚 Study Together — Real-time Virtual Study Room & Focus Platform

**Study Together** is a real-time collaborative study web application integrated with gamification elements, designed to help learners stay motivated, manage their time effectively using the Pomodoro technique, and connect with a focused community.

---

## 🌐 Live Demo

- **Frontend (Vercel):** `https://study-together-web.vercel.app`
- **Backend API (Render):** `https://study-together-api.onrender.com`

### 🔑 Quick Test Account
> *Note: The backend server is hosted on Render's free tier, so it may take approximately 15–30 seconds to wake up on the initial request.*

- **Email:** `newaccount@gmail.com`
- **Password:** `12345678`
---

## ✨ Key Features

- **User Authentication & Security:** Account registration and login powered by JWT (JSON Web Token), password hashing with Bcrypt, and an instant **100 Coins** welcome bonus for new members.
- **Smart Lobby:**
  - Create new study rooms categorized by topic (*Programming, Foreign Languages, Exam Prep, Reading, Other*) with a unique 6-character room code.
  - Filter rooms by topic and search quickly by room name or `#room-code`.
  - Top 10 Leaderboard showcasing learners with the highest total focus time, alongside a personal study progress chart.
- **Real-time Study Room (Socket.io):**
  - Synchronized **Pomodoro Timer** (25 minutes focus / 5 minutes break) that automatically logs study minutes, daily streaks, and Coin rewards upon session completion.
  - **Pinned Study Goals:** Publicly display each member's current study goal inside the room in real time.
  - **Live Group Chat:** Instant messaging and discussion right inside the study room.
- **Shop & Workspace Personalization:**
  - Spend earned Coins to unlock aesthetic study room backgrounds (Lo-fi, Library, Coffee Shop, Night Sky, etc.) and relaxing ambient sounds (rain, fireplace, Lo-fi beats).

---

## 🛠️ Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React (Vite), Tailwind CSS, React Router DOM, Axios, Socket.io Client, Lucide React |
| **Backend** | Node.js, Express.js, Socket.io, Mongoose, JSON Web Token (JWT), Bcryptjs |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---
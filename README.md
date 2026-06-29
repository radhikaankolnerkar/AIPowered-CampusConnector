# AIPowered CampusConnector - College Communication & Collaboration Platform

AIPowered CampusConnector is a premium, unified production-ready Full-Stack college communication, academic management, and collaboration platform integrated with Google Gemini AI.

---

## 🌟 Key Features

1.  **Role-Based Dashboards**: Custom metrics and actions for **Students**, **Faculty**, **Placements Cell**, and **Administrators** under RBAC rules.
2.  **AI Co-Pilot Assistant**: ChatGPT-style floating co-pilot that answers queries using student academic contexts (upcoming assignments, schedule data).
3.  **Notice Summarizer & Translator**: Instantly translates announcements into Spanish, French, or Hindi, and uses AI to summarize notices into key bullets.
4.  **Career & Placement Center**: Features an **AI ATS Resume Scanner** and an interactive **AI Mock Technical Interview** practice panel.
5.  **Doubt Solver & Study Planner**: Resolves engineering doubts (DSA, OS, DBMS, CN) and designs custom delimited Pomodoro schedules.
6.  **Real-Time Chat & Discussion Forums**: Private DMs, group chats, and department boards with socket typing indicators and file logging features.
7.  **Smart Attendance Predictor**: Uses exact math to alert students on how many lectures they can miss (safe limit) or must attend (recovery limit) to sustain a 75% rate.

---

## 🛠️ Tech Stack

*   **Frontend**: React (Vite + TS), CSS Design System, Framer Motion, Axios, Socket.io client.
*   **Backend**: Node.js, Express, TypeScript, Mongoose, Socket.io.
*   **Database**: MongoDB (Atlas).
*   **AI Engine**: Google Gemini API (`gemini-1.5-flash`).
*   **Background Jobs**: Native cron-like schedules.

---

## 🐳 Docker Deployment (Local & Production)

To run the entire ecosystem locally including MongoDB and Redis cache services:

```bash
# Build and spin up the containers
docker-compose up --build -d

# Check status of containers
docker-compose ps
```

*   **Frontend Client**: `http://localhost:80`
*   **Backend REST Server**: `http://localhost:5000`

---

## 🚀 CI/CD Pipeline (GitHub Actions)

We configured a production-ready GitHub Action in `.github/workflows/deploy.yml` that validates code styles (linting) and compiles both React and Express builds on every branch commit event.

---

## 📋 Production Checklist

- [x] Configure production environment secrets in `server/.env.production`
- [x] Link to MongoDB Atlas cluster replica string
- [x] Generate production build static assets via Vite (`npm run build`)
- [x] Map Nginx Alpine reverse proxy for frontend builds
- [x] Confirm clean compiler checks (0 errors) on both directories

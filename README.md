# Realtime Chat Application

A modern, responsive real-time chat application built with FastAPI + WebSocket (backend) and React + TypeScript (frontend).

## Features

- 🚀 Real-time messaging with WebSocket
- 💬 Multiple chat rooms
- 📱 Fully responsive design with dark theme
- 💾 Message persistence with PostgreSQL
- 🔄 Auto-scroll to latest messages
- 👤 User presence indicators

## Tech Stack

**Backend:**
- FastAPI
- WebSocket
- SQLAlchemy
- PostgreSQL
- Python 3.13+

**Frontend:**
- React 19
- TypeScript
- TailwindCSS
- Vite

## Prerequisites

- PostgreSQL installed and running
- Python 3.13+
- Node.js and npm

## Quick Start

### 1. Database Setup

Create the PostgreSQL database:
```bash
psql -U postgres
CREATE DATABASE chatdb;
\q
```

(Optional) Create `backend/.env` to customize connection:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chatdb
```

### 2. Backend Setup

```bash
cd backend
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

pip install -r requirements.txt
start.bat  # Windows or ./start.sh (Linux/Mac)
# Or: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs on `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Usage

1. Open `http://localhost:5173`
2. Enter username and room name
3. Click "Join Room" to start chatting
4. Messages are sent in real-time to all users in the same room

## Project Structure

```
realtime-chat/
├── backend/
│   ├── app/              # FastAPI application
│   │   ├── main.py       # API routes & WebSocket
│   │   ├── models.py     # Database models
│   │   ├── schemas.py    # Pydantic schemas
│   │   ├── database.py   # Database config
│   │   ├── config.py     # App config
│   │   └── websocket_manager.py
│   ├── requirements.txt
│   └── start.bat / start.sh
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── JoinRoom.tsx
│   │   │   └── ChatRoom.tsx
│   │   └── index.css
│   └── package.json
└── README.md
```

## Configuration

**Database:** Default connection string:
```
postgresql://postgres:postgres@localhost:5432/chatdb
```

Tables are automatically created on first run.

## Troubleshooting

- **Backend won't start:** Ensure venv is activated, dependencies installed, and PostgreSQL is running with `chatdb` database created
- **Database connection error:** Verify PostgreSQL is running (`pg_isready`) and check `DATABASE_URL` in `.env` or default config
- **Frontend can't connect:** Ensure backend is running on port 8000
- **WebSocket fails:** Check both services are running and no firewall blocking

# 🌍 GlobeTrotter - Multi-City Travel Planning Platform

> Transform complex, multi-city travel planning into a personalized, intelligent, and collaborative experience.

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![React](https://img.shields.io/badge/react-18.3.1-61DAFB.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0-orange.svg)

---

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Testing](#-testing)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **MySQL** 8.0+
- **npm** or **pnpm**

### Step 1: Clone & Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### Step 2: Configure Environment

The `.env` file is already configured in `backend/.env`. Verify your MySQL credentials:

```env
# backend/.env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password   # Update this
DB_NAME=globetrotter_db
```

### Step 3: Setup Database

```bash
cd backend
npm run db:setup
```

This creates the `globetrotter_db` database with:
- 19 tables (users, trips, stops, activities, budgets, etc.)
- Sample seed data
- Triggers and views

### Step 4: Run the Application

**Option A: Use the start script (Windows)**
```bash
./start.bat
```

**Option B: Run manually in separate terminals**

```bash
# Terminal 1 - Backend (Port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (Port 2026)
npm run dev
```

### Step 5: Access the App

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:2026 |
| **Backend API** | http://localhost:5000/api |
| **API Health Check** | http://localhost:5000/api/health |

---

## ✨ Features

### Core Features
- 🔐 **User Authentication** - JWT-based secure auth with refresh tokens
- 📝 **Trip Management** - Create, edit, duplicate, delete trips
- 🗓️ **Itinerary Builder** - Add cities, set dates, reorder stops
- 🎯 **Activity Planning** - Search and schedule activities
- 💰 **Budget Tracking** - Automatic cost breakdown with alerts
- 🔗 **Trip Sharing** - Public links or invite collaborators

### AI-Powered Features (Google Gemini)
- 🤖 **Smart Itinerary Suggestions**
- 💡 **Budget Optimization**
- 🎯 **Personalized Recommendations**
- ✍️ **Content Generation**
- 💬 **Travel Chat Assistant**

### Real-Time Collaboration
- 👥 **Multi-user Editing** - Socket.io powered
- 🔄 **Live Updates** - See changes instantly
- 💬 **Trip Chat** - Communicate with travel companions

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS, Radix UI |
| **Backend** | Node.js, Express.js, Socket.io |
| **Database** | MySQL 8.0 |
| **AI** | Google Gemini 1.5 Flash |
| **Auth** | JWT + Refresh Tokens |
| **Styling** | TailwindCSS 4, Motion (Framer), Recharts |

---

## 📁 Project Structure

```
├── backend/                 # Node.js/Express API
│   ├── database/           # SQL schema & seed files
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── middleware/     # Auth, logging, error handling
│   │   ├── routes/         # API endpoints
│   │   └── services/       # Business logic (AI, Budget, Email)
│   └── .env                # Environment variables
├── src/                    # React Frontend
│   ├── app/
│   │   ├── components/     # UI components
│   │   └── App.tsx         # Main app component
│   ├── contexts/           # React contexts
│   ├── services/           # API services
│   └── styles/             # CSS & theme files
├── package.json            # Frontend dependencies
└── vite.config.ts          # Vite configuration
```

---

## 📚 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/profile` | Get current user |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips` | List user's trips |
| POST | `/api/trips` | Create new trip |
| GET | `/api/trips/:id` | Get trip details |
| PUT | `/api/trips/:id` | Update trip |
| DELETE | `/api/trips/:id` | Delete trip |
| POST | `/api/trips/:id/stops` | Add city to trip |
| PUT | `/api/trips/:id/stops/reorder` | Reorder stops |

### Budget
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets/trip/:tripId` | Get budget overview |
| GET | `/api/budgets/trip/:tripId/calculate` | Full budget breakdown |
| POST | `/api/budgets/trip/:tripId/expenses` | Add expense |
| POST | `/api/budgets/trip/:tripId/auto-allocate` | Auto-allocate budget |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/itinerary/suggest` | Get AI itinerary suggestions |
| POST | `/api/ai/budget/optimize` | Optimize budget |
| POST | `/api/ai/recommendations/activities` | Activity recommendations |
| POST | `/api/ai/chat` | Chat with AI assistant |

---

## 🧪 Testing

### Quick API Test

```bash
# Health check
curl http://localhost:5000/api/health

# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!","full_name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

See `backend/test-api.http` for a complete test collection.

---

## 🤝 Contributing

This project was created for the Oddo-X-SNS Hackathon 2026.

---

## 📄 License

MIT License - See LICENSE file for details.
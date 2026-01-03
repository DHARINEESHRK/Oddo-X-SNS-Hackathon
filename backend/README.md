# GlobeTrotter Backend API

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+

### Installation

1. **Install dependencies**
```bash
cd backend
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your MySQL credentials
```

3. **Setup database**
```bash
# First, create the database in MySQL:
# mysql -u root -p
# CREATE DATABASE globetrotter_db;

# Then run setup script:
npm run db:setup
```

4. **Start server**
```bash
# Development
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

## 📁 Project Structure

```
backend/
├── database/
│   ├── schema.sql          # Database tables
│   └── seed.sql            # Initial data
├── src/
│   ├── config/
│   │   └── database.js     # MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication
│   │   ├── errorHandler.js # Error handling
│   │   └── logger.js       # Request logging
│   ├── routes/
│   │   ├── auth.js         # Authentication
│   │   ├── users.js        # User profile
│   │   ├── trips.js        # Trip management
│   │   ├── cities.js       # Destinations
│   │   ├── activities.js   # Activities
│   │   ├── budgets.js      # Budget tracking
│   │   ├── shares.js       # Trip sharing
│   │   └── community.js    # Social features
│   ├── services/
│   │   └── emailService.js # Email sending
│   └── server.js           # Express app
├── uploads/                # Uploaded files
├── .env.example
└── package.json
```

---

## 🔐 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/profile` | Get current user |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get full profile |
| PUT | `/api/users/me` | Update profile |
| POST | `/api/users/me/avatar` | Upload avatar |
| PUT | `/api/users/me/password` | Change password |
| GET | `/api/users/me/favorites` | Get favorites |
| GET | `/api/users/me/notifications` | Get notifications |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips` | List user's trips |
| POST | `/api/trips` | Create trip |
| GET | `/api/trips/:id` | Get trip details |
| PUT | `/api/trips/:id` | Update trip |
| DELETE | `/api/trips/:id` | Delete trip |
| POST | `/api/trips/:id/duplicate` | Duplicate trip |
| POST | `/api/trips/:id/stops` | Add city to trip |
| PUT | `/api/trips/:id/stops/:stopId` | Update stop |
| DELETE | `/api/trips/:id/stops/:stopId` | Remove stop |
| POST | `/api/trips/:id/stops/:stopId/activities` | Add activity |

### Cities & Activities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cities` | Search cities |
| GET | `/api/cities/popular` | Popular cities |
| GET | `/api/cities/:id` | City details |
| GET | `/api/cities/:id/activities` | City activities |
| GET | `/api/activities` | Search activities |
| GET | `/api/activities/categories` | Activity categories |
| GET | `/api/activities/:id` | Activity details |
| POST | `/api/activities/:id/favorite` | Toggle favorite |
| POST | `/api/activities/:id/review` | Add review |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets/trip/:tripId` | Budget overview |
| PUT | `/api/budgets/:id` | Update allocation |
| POST | `/api/budgets/trip/:tripId/expenses` | Add expense |
| GET | `/api/budgets/trip/:tripId/expenses` | List expenses |
| PUT | `/api/budgets/expenses/:id` | Update expense |
| DELETE | `/api/budgets/expenses/:id` | Delete expense |
| GET | `/api/budgets/trip/:tripId/analytics` | Budget analytics |

### Sharing
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/shares/trip/:tripId` | Share trip |
| GET | `/api/shares/trip/:tripId` | Get shares |
| GET | `/api/shares/token/:token` | Get shared trip |
| PUT | `/api/shares/:id` | Update permissions |
| DELETE | `/api/shares/:id` | Revoke share |
| GET | `/api/shares/shared-with-me` | Shared with me |

### Community
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/community/posts` | Get posts feed |
| POST | `/api/community/posts` | Create post |
| GET | `/api/community/posts/:id` | Get post |
| DELETE | `/api/community/posts/:id` | Delete post |
| POST | `/api/community/posts/:id/like` | Like/unlike |
| POST | `/api/community/posts/:id/comments` | Add comment |
| GET | `/api/community/trending` | Trending topics |

### AI-Powered Features 🤖
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/itinerary/suggest` | Generate smart itinerary |
| POST | `/api/ai/itinerary/optimize-order` | Optimize city order |
| POST | `/api/ai/budget/optimize` | Budget optimization |
| POST | `/api/ai/budget/predict` | Predict trip costs |
| GET | `/api/ai/recommendations/destinations` | Destination recommendations |
| POST | `/api/ai/recommendations/activities` | Activity recommendations |
| POST | `/api/ai/content/trip-description` | Generate description |
| POST | `/api/ai/content/travel-tips` | Generate travel tips |
| POST | `/api/ai/content/social-caption` | Social media captions |
| POST | `/api/ai/chat` | Chat with AI assistant |
| POST | `/api/ai/quick/suggest-activities` | Quick activity suggestions |

---

## 🔑 Authentication

All protected endpoints require Bearer token:

```
Authorization: Bearer <access_token>
```

**Token Flow:**
1. Login → Get access + refresh tokens
2. Access token expires (15 min) → Use refresh token
3. Refresh token expires (7 days) → Re-login

---

## 📊 Database Schema

### Core Tables
- `users` - User accounts
- `trips` - User trips
- `trip_stops` - Cities in trips
- `trip_activities` - Activities in trips
- `budgets` - Budget categories
- `expenses` - Individual expenses

### Reference Data
- `countries` - Country list
- `cities` - Destination cities
- `activities` - Things to do
- `activity_categories` - Activity types

### Social Features
- `shared_trips` - Trip sharing
- `reviews` - User reviews
- `user_favorites` - Saved items
- `community_posts` - Social posts
- `post_likes` - Post likes
- `post_comments` - Comments

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | development |
| `PORT` | Server port | 5000 |
| `DB_HOST` | MySQL host | localhost |
| `DB_PORT` | MySQL port | 3306 |
| `DB_USER` | MySQL user | root |
| `DB_PASSWORD` | MySQL password | - |
| `DB_NAME` | Database name | globetrotter_db |
| `JWT_SECRET` | Access token secret | - |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `FRONTEND_URL` | Frontend URL | http://localhost:2026 |
| `GEMINI_API_KEY` | Google Gemini API key | - |

---

## 🧪 Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234","full_name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234"}'
```

---

## 📝 License

MIT

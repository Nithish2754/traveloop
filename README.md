# 🌍 Traveloop — Premium Travel Planning App

> *Plan extraordinary journeys. Curate perfect itineraries. Travel smarter.*

Traveloop is a full-stack travel planning web application built with **React + Tailwind CSS** on the frontend and **Node.js + Express + PostgreSQL** on the backend. Features JWT authentication, drag-and-drop itinerary building, budget tracking, packing checklists, trip journals, and public shareable itineraries.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Auth | JWT login/signup with bcrypt password hashing |
| 🗺️ Itinerary Builder | Drag & drop stops with @dnd-kit, add cities from 20+ seeded destinations |
| 📅 Itinerary View | Timeline and Calendar view modes with activity blocks |
| 💰 Budget Tracker | Per-category budgeting with Recharts pie + bar charts |
| 🎒 Packing Checklist | Categorized items with progress bar and reset |
| 📔 Trip Journal | Note creation with optional city tagging |
| 🔗 Share Links | Public shareable itinerary via `/share/:token` with clone feature |
| 👤 User Profile | Edit name, email, avatar, language preference |
| 🛡️ Admin Dashboard | Stats, charts, and user management (admin-only) |
| 📱 Responsive | Mobile-first with bottom nav, desktop with sidebar |

---

## 🏗️ Tech Stack

**Frontend**
- React 18 + React Router v6
- Tailwind CSS (earth-tone palette, Playfair Display + DM Sans)
- Recharts (pie & bar charts)
- @dnd-kit/core (drag-and-drop)
- react-hook-form + Zod (validation)
- react-hot-toast (notifications)
- Lucide React (icons)
- Axios

**Backend**
- Node.js + Express.js
- PostgreSQL (raw `pg` driver)
- JWT (jsonwebtoken) + bcryptjs
- helmet, cors, morgan, multer

---

## 🗄️ Database Schema

```
users          trips          stops          cities
─────────────  ─────────────  ─────────────  ──────────────
id (uuid)      id (uuid)      id (uuid)      id (uuid)
name           user_id ──►    trip_id ──►    name
email          name           city_id ──►    country
password_hash  description    order_index    region
profile_photo  cover_photo    start_date     cost_index
language_pref  start_date     end_date       popularity_score
created_at     end_date                      description
               is_public      activities     cover_image
               share_token    ──────────────
                              id (uuid)
activities     stop_activities city_id ──►
────────────   ──────────────  name
id (uuid)      id (uuid)       type
city_id ──►    stop_id ──►     description
name           activity_id ──► cost
type           scheduled_time  duration_minutes
description    notes           cover_image
cost
duration_mins  budgets        packing_items   notes
cover_image    ──────────────  ─────────────   ──────────────
               id (uuid)       id (uuid)       id (uuid)
               trip_id ──►     trip_id ──►     trip_id ──►
               transport_$     name            stop_id (opt)
               stay_$          category        content
               activity_$      is_packed       created_at
               meals_$                         updated_at
               misc_$
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** v18+ and npm
- **PostgreSQL** v14+ running locally
- Git (optional)

### 1. Database Setup

Open psql or pgAdmin and run:
```sql
CREATE DATABASE traveloop;
```

Then update the `backend/.env` file with your credentials.

### 2. Configure Environment Variables

**`backend/.env`** (already created — update your values):
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=traveloop
DB_USER=postgres
DB_PASSWORD=yourpassword       ← CHANGE THIS
JWT_SECRET=your_jwt_secret     ← CHANGE THIS
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**`frontend/.env`** (already created):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies

```powershell
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Seed the Database

This creates all tables and populates 20 cities + activities + a demo user:
```powershell
cd backend
npm run seed
```

**Demo credentials:** `demo@traveloop.com` / `demo1234`

### 5. Start the Application

**Option A — Use the launcher script (Windows):**
```
Double-click start_app.bat
```

**Option B — Manually in two terminals:**
```powershell
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm start
```

### 6. Open the App

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Health check:** http://localhost:5000/api/health

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/trips` | ✅ | List user's trips |
| POST | `/api/trips` | ✅ | Create trip |
| GET | `/api/trips/:id` | ✅ | Get trip |
| PUT | `/api/trips/:id` | ✅ | Update trip |
| DELETE | `/api/trips/:id` | ✅ | Delete trip |
| GET | `/api/trips/:id/full` | ✅ | Trip with stops + activities |
| GET | `/api/stops/:tripId` | ✅ | List stops |
| POST | `/api/stops` | ✅ | Add stop |
| DELETE | `/api/stops/:id` | ✅ | Remove stop |
| PUT | `/api/stops/reorder/batch` | ✅ | Reorder stops |
| POST | `/api/stops/:stopId/activities` | ✅ | Add activity to stop |
| DELETE | `/api/stops/activities/:saId` | ✅ | Remove activity |
| GET | `/api/cities?search=&country=` | ❌ | Search cities |
| GET | `/api/cities/popular` | ❌ | Top 8 cities |
| GET | `/api/activities?city_id=&type=` | ❌ | List activities |
| GET | `/api/budgets/:tripId` | ✅ | Get budget |
| PUT | `/api/budgets/:tripId` | ✅ | Update budget |
| GET | `/api/packing/:tripId` | ✅ | Packing items |
| POST | `/api/packing/:tripId` | ✅ | Add item |
| PUT | `/api/packing/:id` | ✅ | Toggle item |
| PUT | `/api/packing/:tripId/reset` | ✅ | Reset all items |
| GET | `/api/notes/:tripId` | ✅ | List notes |
| POST | `/api/notes/:tripId` | ✅ | Create note |
| PUT | `/api/notes/:id` | ✅ | Edit note |
| DELETE | `/api/notes/:id` | ✅ | Delete note |
| GET | `/api/users/me` | ✅ | Get profile |
| PUT | `/api/users/me` | ✅ | Update profile |
| DELETE | `/api/users/me` | ✅ | Delete account |
| GET | `/api/share/:token` | ❌ | Public itinerary |
| POST | `/api/share/:token/clone` | ✅ | Clone trip |
| GET | `/api/admin/stats` | 🛡️ | Admin stats |

---

## 🗂️ Project Structure

```
TRAVEL LOOP/
├── start_app.bat              ← Launch both servers
├── start_backend.bat
├── start_frontend.bat
│
├── backend/
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── server.js          ← Express app entry
│       ├── db/
│       │   ├── index.js       ← pg Pool
│       │   ├── schema.sql     ← All table definitions
│       │   └── seed.js        ← 20 cities + activities
│       ├── middleware/
│       │   └── auth.js        ← JWT middleware
│       └── routes/
│           ├── auth.js
│           ├── trips.js
│           ├── stops.js
│           ├── cities.js
│           ├── activities.js
│           ├── budgets.js
│           ├── packing.js
│           ├── notes.js
│           ├── users.js
│           ├── share.js
│           └── admin.js
│
└── frontend/
    ├── .env
    ├── package.json
    ├── tailwind.config.js
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css          ← Global styles + Tailwind
        ├── App.js             ← Router + routes
        ├── api/
        │   └── index.js       ← Axios API layer
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   ├── AppLayout.js
        │   ├── Sidebar.js
        │   ├── BottomNav.js
        │   ├── ProtectedRoute.js
        │   └── Skeletons.js
        └── pages/
            ├── LoginPage.js
            ├── Dashboard.js
            ├── TripList.js
            ├── CreateTrip.js
            ├── ItineraryBuilder.js
            ├── ItineraryView.js
            ├── BudgetScreen.js
            ├── PackingChecklist.js
            ├── NotesJournal.js
            ├── SharedItinerary.js
            ├── UserProfile.js
            └── AdminDashboard.js
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary (Terracotta) | `#e25d1e` |
| Accent (Forest Green) | `#437849` |
| Background | `#faf7f2` (cream) |
| Sand | `#d88d2a` |
| Display Font | Playfair Display |
| Body Font | DM Sans |

---

## 📝 Notes

- The `tailwindcss` version used is **v3** (not v4) for stability with `postcss`
- JWT tokens are stored in `localStorage` under key `traveloop_token`
- The `share_token` is auto-generated on trip creation (UUID v4)
- To make a user admin: `INSERT INTO admin_users (user_id, role) VALUES ('<user-id>', 'admin');`
- Images are loaded from Unsplash URLs — no file upload server is required for demo

---

*Built with ❤️ by Traveloop*

# 🌙 LunaFlow

> **Track Your Flow, Know Your Rhythm**

A beautiful, privacy-first menstrual cycle and wellness tracking web app.
**Frontend → Vercel** | **Backend → Render** | **Database → MongoDB Atlas**

---

## 🚀 Deployment Guide

### Step 1 — MongoDB Atlas (free)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → create a free cluster
2. Create a database user (username + password)
3. Under **Network Access** → add `0.0.0.0/0` (allow all IPs for Render)
4. Click **Connect** → **Drivers** → copy the connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/lunaflow?retryWrites=true&w=majority
   ```

---

### Step 2 — Deploy Backend to Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Set these values:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add **Environment Variables**:
   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | your Atlas connection string |
   | `FRONTEND_URL` | `https://your-app.vercel.app` (set after Step 3) |
6. Click **Deploy** — copy your Render URL (e.g. `https://lunaflow-api.onrender.com`)

---

### Step 3 — Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Set **Root Directory** to `client`
4. Framework: **Create React App** (auto-detected)
5. Add **Environment Variable**:
   | Key | Value |
   |-----|-------|
   | `REACT_APP_API_URL` | `https://lunaflow-api.onrender.com/api` |
6. Click **Deploy**

### Step 4 — Update CORS on Render

Go back to Render → your service → Environment → update `FRONTEND_URL` to your Vercel URL.
Render will redeploy automatically.

---

## 💻 Local Development

```bash
# 1. Clone
git clone <your-repo>
cd lunaflow

# 2. Install all dependencies
npm run install:all

# 3. Configure server
cp server/.env.example server/.env
# Edit server/.env — set MONGODB_URI

# 4. Configure client (optional for local, proxy is automatic)
cp client/.env.example client/.env
# Leave REACT_APP_API_URL empty for local dev

# 5. Run both
npm run dev
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
```

---

## 📁 Project Structure

```
lunaflow/
├── client/                   # React 18 — deploy to Vercel
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── context/AppContext.js     # Global state + cycle logic
│   │   ├── services/api.js           # Axios API layer
│   │   ├── utils/index.js            # Constants & helpers
│   │   ├── components/
│   │   │   ├── layout/AppLayout.js   # Bottom nav
│   │   │   ├── onboarding/           # 5-step first-launch flow
│   │   │   └── common/LoadingScreen.js
│   │   └── pages/
│   │       ├── Dashboard.js          # Home + cycle overview
│   │       ├── Tracker.js            # Period/Mood/Symptoms/Flow
│   │       ├── Calendar.js           # Monthly view
│   │       ├── Analytics.js          # Chart.js visualizations
│   │       ├── Journal.js            # Wellness journal
│   │       └── Settings.js           # Profile + data export
│   ├── vercel.json                   # SPA routing + cache headers
│   ├── postcss.config.js             # Required for Tailwind
│   └── tailwind.config.js
│
├── server/                   # Express + MongoDB — deploy to Render
│   ├── index.js              # Entry point with CORS config
│   ├── config/db.js          # Mongoose connection
│   ├── models/index.js       # All Mongoose schemas
│   ├── controllers/index.js  # CRUD logic
│   └── routes/index.js       # REST endpoints
│
├── render.yaml               # Render auto-deploy config
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

```
GET    /health              → server health check

GET    /api/profile         → get user profile
POST   /api/profile         → create profile (onboarding)
PUT    /api/profile         → update profile

GET    /api/periods         → list all periods
POST   /api/periods         → log a period
PUT    /api/periods/:id     → update period
DELETE /api/periods/:id     → delete period

GET    /api/moods           → list mood logs
POST   /api/moods           → log mood
PUT    /api/moods/:id       → update mood
DELETE /api/moods/:id       → delete mood

GET    /api/symptoms        → list symptom logs
POST   /api/symptoms        → log symptom
...same pattern for /api/flow and /api/journals

GET    /api/analytics       → summary data for charts
```

---

## 🎨 Design System

| Token | Hex | Use |
|-------|-----|-----|
| Lavender (primary) | `#A78BFA` | Buttons, active nav |
| Soft Pink (secondary) | `#F9A8D4` | Period markers, accents |
| Moonlight Purple (accent) | `#C4B5FD` | Gradients |
| Background | `#FFF7FB` | Page bg |
| Text | `#374151` | Body copy |

4 Themes: Moonlight Lavender · Blossom Pink · Soft Purple · Ocean Blue

---

## 📱 Android (Future — Capacitor)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init
npm run build
npx cap add android
npx cap sync
npx cap open android
```

`capacitor.config.ts` is already included and pre-configured.

---

Made with 💜 for wellness and privacy. No accounts. No tracking.

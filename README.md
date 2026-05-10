# Expense Tracker (Cloud Sync + Multi User + Mobile PWA)

A full-stack expense tracker with:

- User registration and login (JWT auth)
- Per-user expense data in MongoDB
- Per-user monthly budget sync
- Responsive UI for phone and desktop
- PWA install support for iOS and Android

## Architecture

- Frontend: React + Vite (`frontend/`)
- Backend: Node.js + Express + Mongoose (`backend/`)
- Database: MongoDB Atlas (free tier)

## Local Development

### 1) Install dependencies

```bash
npm install
```

### 2) Backend env

Create `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=replace-with-a-strong-secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3) Frontend env (optional for local)

Create `frontend/.env` only if needed:

```env
VITE_API_URL=
```

For local dev, empty `VITE_API_URL` uses Vite proxy (`/api` -> `http://localhost:3000`).

### 4) Run

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## Free Cloud Deployment

## Step A: Create MongoDB Atlas (Free)

1. Create account at MongoDB Atlas.
2. Create a free cluster (`M0`).
3. Create DB user (username/password).
4. In Network Access, allow `0.0.0.0/0` (for easy setup; tighten later).
5. Copy connection string and replace `<password>`.

Example:

```text
mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/expense-tracker?retryWrites=true&w=majority
```

## Step B: Deploy Backend on Render (Free)

1. Push this project to GitHub.
2. In Render, create **Web Service** from repo.
3. Configure:
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
4. Add environment variables:
- `PORT=3000`
- `MONGODB_URI=<atlas_connection_string>`
- `JWT_SECRET=<strong_random_secret>`
- `CLIENT_URL=<your_frontend_url_after_deploy>`
- `NODE_ENV=production`
5. Deploy and copy backend URL, e.g. `https://expense-api.onrender.com`.

Health check:

- `https://expense-api.onrender.com/api/health`

## Step C: Deploy Frontend on Vercel (Free)

1. Import GitHub repo into Vercel.
2. Configure:
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
3. Add env var:
- `VITE_API_URL=https://expense-api.onrender.com`
4. Deploy.

## Step D: Final CORS update

Update backend env on Render:

- `CLIENT_URL=https://your-vercel-app.vercel.app`

Redeploy backend once after this.

## Mobile Usage (iOS + Android)

This app is PWA-enabled.

### Android (Chrome)

1. Open deployed frontend URL.
2. Tap browser menu.
3. Choose `Install app` or `Add to Home screen`.

### iOS (Safari)

1. Open deployed frontend URL in Safari.
2. Tap Share icon.
3. Tap `Add to Home Screen`.
4. Launch from home screen like a native app.

## API Summary

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/expenses`
- `POST /api/expenses`
- `PUT /api/expenses/:id`
- `DELETE /api/expenses/:id`
- `GET /api/budgets`
- `PUT /api/budgets/:month` (`YYYY-MM`)

All expense and budget routes require `Authorization: Bearer <token>`.

## Notes

- Data is now cloud synced by user account, not browser-only.
- PWA offline behavior is basic shell caching. Online connection is needed for API sync.
- If Render free service sleeps, first API call may be slow while it wakes up.
# Expense-Tracker

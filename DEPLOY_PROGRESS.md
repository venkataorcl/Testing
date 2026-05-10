# Expense Tracker Deployment Progress

Last updated: May 8, 2026

## Completed So Far

- Built full-stack expense tracker with:
  - Multi-user authentication (register/login)
  - JWT-protected APIs
  - MongoDB models for users, expenses, budgets
  - Cloud sync-ready frontend
  - Mobile PWA support (iOS + Android install)
- Updated project documentation with deployment steps in `README.md`.
- Initialized local workflow conversation for deployment.
- Completed Git setup milestone (`done` confirmed in chat).
- Completed MongoDB Atlas setup milestone (`Step 2` instructions provided).

## Current Status

- Paused before **Step 3: Deploy backend on Render**.
- Next time we resume, we should do backend deploy first, then frontend deploy.

## Resume Checklist (Tomorrow)

1. Deploy backend on Render (free):
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Env vars required:
     - `PORT=3000`
     - `MONGODB_URI=<your atlas uri>`
     - `JWT_SECRET=<strong secret>`
     - `CLIENT_URL=<frontend url later>`
     - `NODE_ENV=production`
2. Verify backend health endpoint:
   - `https://<render-backend-url>/api/health`
3. Deploy frontend on Vercel:
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Env var:
     - `VITE_API_URL=https://<render-backend-url>`
4. Update Render `CLIENT_URL` to Vercel URL and redeploy backend.
5. Mobile install:
   - Android Chrome: Install app / Add to home screen
   - iOS Safari: Share -> Add to Home Screen

## Notes

- Do not store Atlas password in repo files.
- Use `.env` values only in platform environment settings.
- If Render free instance sleeps, first request may be slow.

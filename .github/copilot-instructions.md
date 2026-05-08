# Expense Tracker - Development Instructions

This is a full-stack expense tracker application for daily expense management.

## Project Stack
- Frontend: React 18 + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Auth: JWT

## Project Setup Status
✅ Project structure created
✅ All dependencies installed (329 packages)
✅ Frontend builds successfully
✅ Backend server configured
✅ VS Code tasks configured

## Quick Start

```bash
# Start all development servers
npm run dev

# Or start individually:
npm run dev --workspace=frontend   # Frontend on http://localhost:5173
npm run dev --workspace=backend    # Backend on http://localhost:3000
```

## Build & Test
```bash
npm run build    # Build for production
npm run test     # Run tests
```

## Folder Structure
- `frontend/` - React + Vite application
- `backend/` - Express server
- `shared/` - Shared types and utilities
- `.github/` - GitHub configuration
- `.vscode/` - VS Code tasks

## Next Steps
1. Start development servers: `npm run dev`
2. Frontend will be available at http://localhost:5173
3. Backend API will be at http://localhost:3000
4. Configure MongoDB connection in `backend/.env`
5. Begin implementing core features (expenses, budgets, reports)

## Available VS Code Tasks
- Start Frontend Dev Server
- Start Backend Dev Server
- Start All Dev Servers
- Build Project
- Run Tests

Run tasks with Cmd+Shift+P → Tasks: Run Task

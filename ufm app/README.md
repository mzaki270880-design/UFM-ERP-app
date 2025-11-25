UFM Optimized App - Render Postgres + Mobile-First UI
====================================================

Structure:
  - frontend/    (Next.js mobile-first UI)
  - backend/     (Express backend with Postgres integration)
  - docker-compose.yml
  - migrations (SQL migrations)
  - smoke-test.sh

Local quick start (Docker Compose):
  1. docker compose up --build
  2. Wait for services to start (frontend http://localhost:3000, backend http://localhost:3001)
  3. Run migrations: psql postgres://postgres:postgres@localhost:5432/ufm -f backend/migrations/001_initial.sql
  4. Run smoke tests: ./smoke-test.sh

Deploy to Render (Backend + Postgres) and Vercel (Frontend):
  - Push to GitHub repo
  - On Render, create Postgres and Web Service using /backend as root
  - On Vercel, import frontend from /frontend
  - Set environment variable NEXT_PUBLIC_API_BASE to the backend URL in Vercel

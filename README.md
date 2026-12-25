# The Engineer's Book

An old-book themed, interactive portfolio for Nigmanand Das — AI/LLM Engineer & Backend Engineer.

## Structure

- `apps/client` — the public book (React + Vite + Tailwind + react-pageflip)
- `apps/admin` — the CMS used to edit the book's content
- `server` — NestJS API (MongoDB + Redis)
- `shared` — shared TypeScript types

## Local development

1. Start MongoDB + Redis:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
2. Copy `.env.example` to `.env` in `server/`, `apps/client/`, and `apps/admin/`, and fill in values (a `JWT_SECRET` and `ADMIN_SEED_PASSWORD` are required for the server).
3. Install dependencies and seed the database:
   ```bash
   npm install
   npm run seed --workspace=server
   ```
4. Run everything:
   ```bash
   npm run dev
   ```
   - Client (the book): http://localhost:5173
   - Admin (the CMS): http://localhost:5174
   - Server API: http://localhost:4000/api

Log in to the admin with the email/password from `ADMIN_SEED_PASSWORD` in `server/.env`.

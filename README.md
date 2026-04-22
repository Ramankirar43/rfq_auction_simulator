# British Auction in RFQ System


- Frontend: role-based buyer/supplier flows, live auction screens, ranking updates.
- Backend: MVC Express + Socket.IO rooms (`auction_<rfqId>`), bid validation, extension engine.
- Data: PostgreSQL via `pg`, schema + seed scripts.

## 2) Schema Design SQL
- File: `server/sql/schema.sql`
- Seed users: `server/sql/seed.sql`

## 3) Backend Code
- Location: `server/`
- Start: `npm run dev`

## 4) Frontend Code
- Location: `client/`
- Start: `npm run dev`

## 5) Setup Instructions
1. Create PostgreSQL DB (example: `rfq_auction`).
2. Backend env: copy `server/.env.example` to `server/.env`.
3. Frontend env: copy `client/.env.example` to `client/.env`.
4. Seed DB:
   - `cd server`
   - `npm run seed`
5. Run backend: `npm run dev`
6. Run frontend: `cd ../client && npm run dev`

## 6) Environment Variables Example
- Backend: `server/.env.example`
- Frontend: `client/.env.example`

## 7) Demo Login Users
- Buyer: `buyer@test.com` / `1234`
- Supplier1: `sup1@test.com` / `1234`
- Supplier2: `sup2@test.com` / `1234`
- Supplier3: `sup3@test.com` / `1234`

## Deployment
- Frontend (Vercel): set `VITE_API_URL` and `VITE_SOCKET_URL`.
- Backend (Render): set `DATABASE_URL`, `CLIENT_URL`, `PORT`.

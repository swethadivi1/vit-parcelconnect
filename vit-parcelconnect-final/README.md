# VIT ParcelConnect

A peer-to-peer parcel pickup and delivery platform for VIT hostel students. Students heading to the campus parcel office can post a **trip**; other students can request them to carry a **parcel** back, hand it over with an **OTP-based delivery confirmation**, and raise a **dispute** if something goes wrong.

Built as a full-stack web app: **React (Vite)** frontend, **Node.js / Express** REST API, **PostgreSQL** database.

---

## Table of Contents

- [Features](#features)
- [Project Roadmap (Review 1 / 2 / 3)](#project-roadmap-review-1--2--3)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema (ERD)](#database-schema-erd)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Database Setup](#1-database-setup)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Application Routes (Frontend)](#application-routes-frontend)
- [Screenshots](#screenshots)
- [Pushing This Project to GitHub](#pushing-this-project-to-github)
- [License](#license)

---

## Features

- **Authentication** — JWT-based register/login restricted to VIT email addresses.
- **Post a Trip** — Students heading to the parcel office list their trip (location, date, time slot, carrying capacity).
- **Browse Trips** — Other students browse active trips and pick one that suits their schedule.
- **Request a Parcel Pickup** — Submit parcel details, tracking ID, and locker/shop info against a chosen trip.
- **Accept / Reject Requests** — Trip owners review incoming requests and accept or reject them.
- **In-Transit + OTP Handover** — Once accepted, the deliverer marks the parcel "In Transit," generates a 4-digit OTP, and the requester verifies that OTP to confirm the handover — closing the transaction.
- **Transaction / Delivery History** — A ledger of every delivery a user was part of, as requester or deliverer, with fee and payment status.
- **Disputes** — Requesters can raise a dispute against a delivery; admins can review and resolve it.
- **Admin Dashboard** — A `/admin` screen (separate admin login) with tabs for Users, Transactions, and Disputes, plus one-click dispute resolution ("Mark In Review" / "Mark Resolved").
- **Profile Management** — Edit hostel block, room number, and phone number.

## Project Roadmap (Review 1 / 2 / 3)

The backend implements the full feature set already, but the frontend rolls features out behind a
`VITE_REVIEW_STAGE` flag (see [Environment Variables](#environment-variables)) so each review demonstrates a clear,
incremental slice of the ERD rather than the whole system at once.

| Milestone | ERD relationship demonstrated | What's live in the UI |
|---|---|---|
| **Review 1** (`VITE_REVIEW_STAGE=1`) | `Users (1:M) Trips (1:M) Parcel_Requests` | Register/login, post & browse trips, submit a parcel request, accept/reject requests |
| **Review 2** (`VITE_REVIEW_STAGE=2`) | `Parcel_Requests (1:1) Transactions` | + In-Transit handover, OTP-based delivery confirmation, transaction history |
| **Review 3** (`VITE_REVIEW_STAGE=3`) | `Parcel_Requests (1:M) Disputes (M:1) Admins` | + Student-facing dispute filing (**not yet built** — planned before Review 3), admin dashboard, final testing/polish |

Planned before Review 3: a "Raise a Dispute" form on the requester/deliverer side (the API already supports it via
`POST /disputes`; only the UI is pending).

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 19, React Router 7, Vite 8 |
| Backend    | Node.js, Express 4 |
| Database   | PostgreSQL (`pg` driver, raw SQL) |
| Auth       | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcrypt` |
| Validation | `express-validator` |
| Linting    | `oxlint` |

## Project Structure

```
vit-parcelconnect/
├── backend/
│   ├── src/
│   │   ├── app.js                 # Express app entry point
│   │   ├── config/db.js           # PostgreSQL connection pool
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT auth guard
│   │   │   └── errorHandler.js
│   │   ├── controllers/           # Route handlers (business logic)
│   │   └── routes/                # Express routers per resource
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js          # Fetch wrapper for the backend API
│   │   ├── context/AuthContext.jsx
│   │   ├── components/            # Layout, ProtectedRoute, StatusBadge
│   │   ├── pages/                 # One component per route
│   │   └── App.jsx                # Router configuration
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql                 # Full PostgreSQL schema (DDL)
└── README.md
```

## Database Schema (ERD)

Six entities matching the project's ERD:

```
Users (1)───(M) Trips (1)───(M) Parcel_Requests (1)───(1) Transactions
                                      │
                                      │ (M)
                                      ▼
                                  Disputes (M)───(1) Admins
```

- **users** — student accounts (name, VIT email, password hash, hostel block, room, phone).
- **trips** — a pickup trip a student posts (location, date, time slot, capacity, status).
- **parcel_requests** — a request from one student against another's trip (parcel details, tracking ID, delivery status).
- **transactions** — 1:1 with a parcel request; holds the delivery fee, OTP pin, and payment status.
- **admins** — moderator accounts.
- **disputes** — a complaint raised against a parcel request, resolved by an admin.

Full DDL with constraints and indexes lives in [`database/schema.sql`](./database/schema.sql).

## Getting Started

### Prerequisites

- Node.js **18+**
- PostgreSQL **13+** running locally (or a connection string to a hosted instance)
- npm

### 1. Database Setup & Automated Initialization

You can initialize PostgreSQL automatically using the backend setup script:

```bash
cd backend
npm install
npm run db:setup
```

This will automatically create `parcelconnect_db`, apply `database/schema.sql`, and populate demo seed data (`database/seed.sql`).

Alternatively, manually load the schema into PostgreSQL:

```bash
createdb parcelconnect_db
psql -d parcelconnect_db -f database/schema.sql
psql -d parcelconnect_db -f database/seed.sql
```

### 2. Backend Setup

```bash
cd backend
# Create .env from template if not already present
cp .env.example .env
npm install
npm start        # starts on http://localhost:5000
```

Verify backend health:

```bash
curl http://localhost:5000/api/health
# {"status":"ok","service":"parcelconnect-backend"}
```

Run automated Review-1 end-to-end test suite:

```bash
node scripts/testReview1.js
```

### 3. Frontend Setup

```bash
cd frontend
# Create .env from template
cp .env.example .env
npm install
npm run dev         # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser. You'll land on `/login` — register a new account to get started.

## Environment Variables

**backend/.env**

| Variable         | Description                              | Example                        |
|------------------|-------------------------------------------|---------------------------------|
| `PORT`           | Port the API listens on                   | `5000`                          |
| `DB_HOST`        | PostgreSQL host                           | `localhost`                     |
| `DB_PORT`        | PostgreSQL port                           | `5432`                          |
| `DB_NAME`        | Database name                             | `parcelconnect`                 |
| `DB_USER`        | PostgreSQL user                           | `postgres`                      |
| `DB_PASSWORD`    | PostgreSQL password                       | `your_postgres_password`        |
| `JWT_SECRET`     | Secret used to sign JWTs                  | a long random string            |
| `JWT_EXPIRES_IN` | Token lifetime                            | `7d`                             |

**frontend/.env**

| Variable            | Description                                              | Example                         |
|---------------------|-----------------------------------------------------------|----------------------------------|
| `VITE_API_URL`      | Base URL of the backend API                               | `http://localhost:5000/api`     |
| `VITE_REVIEW_STAGE` | Which milestone's features are shown — see [Roadmap](#project-roadmap-review-1--2--3) | `1`, `2`, or `3`                |

## API Reference

Base URL: `/api`

| Resource | Method & Path | Auth | Description |
|---|---|:---:|---|
| Health | `GET /health` | ❌ | Service liveness check |
| Auth | `POST /auth/register` | ❌ | Create an account |
| Auth | `POST /auth/login` | ❌ | Log in, receive a JWT |
| Users | `GET /users/me` | ✅ | Get the logged-in user's profile |
| Users | `PUT /users/me` | ✅ | Update profile fields |
| Trips | `POST /trips` | ✅ | Post a new trip |
| Trips | `GET /trips` | ✅ | Browse all active trips |
| Trips | `GET /trips/mine` | ✅ | List trips you posted |
| Trips | `GET /trips/:id` | ✅ | Trip details |
| Trips | `PUT /trips/:id` | ✅ | Update a trip |
| Trips | `DELETE /trips/:id` | ✅ | Cancel a trip |
| Requests | `POST /requests` | ✅ | Submit a parcel request against a trip |
| Requests | `GET /requests/mine` | ✅ | Requests you've submitted (outgoing) |
| Requests | `GET /requests/incoming` | ✅ | Requests submitted against your trips |
| Requests | `GET /requests/:id` | ✅ | Request details |
| Requests | `PATCH /requests/:id/accept` | ✅ | Deliverer accepts a request |
| Requests | `PATCH /requests/:id/reject` | ✅ | Deliverer rejects a request |
| Requests | `PATCH /requests/:id/status` | ✅ | Update status (e.g. → In Transit) |
| Transactions | `POST /transactions/:requestId/generate-otp` | ✅ | Deliverer generates the handover OTP |
| Transactions | `POST /transactions/:requestId/verify-otp` | ✅ | Requester verifies OTP → confirms delivery |
| Transactions | `GET /transactions/:requestId` | ✅ | Transaction for a specific request |
| Transactions | `GET /transactions/history` | ✅ | Full delivery/transaction history for the user |
| Disputes | `POST /disputes` | ✅ | Raise a dispute on a request (requester or deliverer only) |
| Disputes | `GET /disputes/:id` | ✅ | Dispute details (requester or deliverer only) |
| Disputes | `PATCH /disputes/:id/resolve` | 🔒 Admin | Admin resolves a dispute |
| Admin | `POST /admin/login` | ✅ | Admin login (separate `admins` table, own JWT) |
| Admin | `GET /admin/users` | 🔒 Admin | List all users |
| Admin | `GET /admin/transactions` | 🔒 Admin | List all transactions |
| Admin | `GET /admin/disputes` | 🔒 Admin | List all disputes |

All authenticated routes expect `Authorization: Bearer <token>`. Admin routes marked 🔒 require an **admin** token
(issued by `POST /admin/login`), not a regular student token — a student's JWT is rejected with `403` even if it's
otherwise valid. There's no self-service admin signup; create one from the CLI:

```bash
cd backend
npm run create-admin -- "Admin Name" admin@vitstudent.ac.in somePassword
```

## Application Routes (Frontend)

| Path | Page | Notes |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/dashboard` | Dashboard | Stats + quick actions |
| `/trips` | Available Trips | Browse & search open trips |
| `/trips/:id` | Trip Details | View a trip, submit a parcel request |
| `/my-trips` | My Trips | Trips you've posted |
| `/create-trip` | Post a Trip | Form to create a trip |
| `/requests` | My Requests | Requests you submitted; verify OTP here |
| `/incoming` | Incoming Requests | Requests against your trips; accept/reject/generate OTP |
| `/history` | Transaction History | All completed/ongoing transactions |
| `/admin/login` | Admin Login | Public, separate from student login |
| `/admin` | Admin Dashboard | Users / Transactions / Disputes tabs, resolve disputes (admin session required) |
| `/profile` | Profile | Edit account details |

## Screenshots

Add screenshots to a `screenshots/` folder at the project root and embed them here, e.g.:

```markdown
![Dashboard](screenshots/01-dashboard.png)
![Trip Details](screenshots/02-trip-details.png)
```

See **[SCREENSHOTS.md](./SCREENSHOTS.md)** for the exact, ordered checklist of every screen to capture and what to click to get there — useful for a lab report or project demo.

## Pushing This Project to GitHub

See **[Pushing to GitHub](#pushing-this-project-to-github)** steps in the setup guide below, or run:

```bash
git init
git add .
git commit -m "Initial commit: VIT ParcelConnect"
git branch -M main
git remote add origin https://github.com/<your-username>/vit-parcelconnect.git
git push -u origin main
```

## License

This project was built for academic purposes as part of a VIT coursework lab. No license is specified — add one (e.g. MIT) if you intend to share it publicly beyond coursework.

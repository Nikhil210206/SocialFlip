# SocialFlip

A marketplace to **buy and sell social media accounts**. Sellers list an
account, an admin verifies it and stores the real account credentials, and a
buyer purchases it and receives the credentials by email.

Fully dynamic and backed by **MongoDB** (users, listings, orders).

## Architecture

```
SocialFlip/
├── backend/                 Express + Mongoose (MongoDB) REST API
│   ├── models/              User, Listing, Order
│   ├── controllers/         auth, listing, admin, checkout, order
│   ├── routes/              /api/auth /api/listings /api/admin /api/checkout /api/orders
│   ├── middleware/auth.js   JWT auth + admin guard
│   ├── utils/email.js       nodemailer (sends if SMTP set, else logs)
│   └── seed.js              seeds users + sample listings
└── frontend/page1-landing/  Vite + React single app (all pages, one router)
```

> The other `frontend/pageN-*` folders are the original per-page prototypes.
> The live app is **`frontend/page1-landing`**, which integrates every screen
> (Home, Marketplace, Listing detail, Messages, Dashboard, Profile, Orders,
> Sell, Login/Signup, Admin) under one router.

## Prerequisites

- Node.js 18+
- A MongoDB connection string (MongoDB Atlas works)

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env     # then set MONGODB_URI and JWT_SECRET
npm install
npm run seed             # creates admin + demo users and sample listings
npm run dev              # starts the API on http://localhost:5050
```

`.env` keys:

| Key | Required | Notes |
|-----|----------|-------|
| `PORT` | no | defaults to 5050 (5000 is taken by macOS Control Center) |
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | `openssl rand -hex 32` |
| `SMTP_*` | no | if set, credential emails send for real; otherwise logged |

### 2. Frontend

```bash
cd frontend/page1-landing
cp .env.example .env      # optional; defaults to http://localhost:5050
npm install
npm run dev               # http://localhost:5173
```

## Seeded accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@socialflip.app` | `admin123` |
| User | `demo@socialflip.app` | `demo123` |

## The flow

1. **Sign up / log in** — real accounts (JWT + bcrypt), stored in MongoDB.
2. **Sell** — a user lists an account (`status: pending`).
3. **Admin verifies** (`/admin`) — stores the real account credentials and
   marks the listing `verified`, making it buyable.
4. **Buy** — a logged-in buyer purchases a verified listing. An order is
   created, the listing is marked `sold`, and the credentials are delivered by
   email (simulated unless SMTP is configured) and shown under **Orders**.

## API

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Log in |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/listings` | optional | List (not-sold; `?mine=1` for own) |
| GET | `/api/listings/:id` | — | One listing (no credentials) |
| POST | `/api/listings` | user | Create a listing |
| POST | `/api/listings/:id/watch` | — | Increment watch count |
| POST | `/api/listings/:id/offers` | optional | Submit an offer |
| GET | `/api/admin/listings` | admin | All listings |
| PATCH | `/api/admin/listings/:id/verify` | admin | Store credentials + verify |
| GET | `/api/admin/orders` | admin | All orders |
| POST | `/api/checkout` | user | Buy a verified listing |
| GET | `/api/orders/mine` | user | Buyer's orders (with credentials) |
| GET | `/api/orders/:id` | user/admin | One order |

## Security notes

- Account credentials are never returned by public listing routes — only to the
  admin who set them and the buyer who purchased.
- Payment card fields are collected by the checkout UI for realism but are
  **never sent to or stored by** the server (this is a mock checkout; wire a
  real processor such as Stripe/Clerk Billing for production).
- Keep `.env` out of version control (it is gitignored).

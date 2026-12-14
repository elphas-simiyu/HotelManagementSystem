# Palmgrove Hotel Management System

Rooms, bookings, a restaurant with online ordering, Paystack payments, Cloudinary image storage and an admin dashboard.

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS v4, Lucide icons, Sonner toasts |
| Backend | Node.js, Express, Sequelize, PostgreSQL, JWT, bcrypt, express-validator, Helmet, rate limiting |
| Payments | Paystack (initialise, verify, signed webhook) |
| Images | Cloudinary (uploaded through the API, admin only) |

## Prerequisites
Node.js 18+, PostgreSQL 13+ (with the `btree_gist` extension, included in `postgresql-contrib`), a Paystack account (test keys) and a Cloudinary account.

## Setup

```bash
# 1. Database
createdb hotel_db        # or create it in pgAdmin

# 2. Backend
cd backend
cp .env.example .env     # then fill in the values (see below)
npm install
npm run db:init          # creates tables + the double-booking constraint
npm run db:seed          # sample rooms, menu and the admin account
npm run dev              # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env     # optional in development
npm install
npm run dev              # http://localhost:5173
```

The Vite dev server proxies `/api` to port 5000, so no CORS setup is needed locally.

### Admin login
The seed script creates the administrator from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` (defaults: `admin@hotel.com` / `ChangeMe123!`). **Change the password before deploying.** Public registration always creates customers; the role is never read from the request.

### Environment variables (`backend/.env`)
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Set `DB_SSL=true` for hosted databases that require SSL |
| `JWT_SECRET` | Long random string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `PAYSTACK_SECRET_KEY` / `PAYSTACK_PUBLIC_KEY` | Paystack **test** keys while developing. The secret key stays on the server |
| `PAYSTACK_CALLBACK_URL` | Frontend page Paystack redirects to: `http://localhost:5173/payment/callback` |
| `CURRENCY` | ISO code enabled on your Paystack account (NGN, GHS, ZAR, KES ...). Amounts are sent in the smallest unit automatically |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | From the Cloudinary dashboard |
| `PENDING_EXPIRY_MINUTES` | How long an unpaid booking/order holds its room (default 30) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma separated |
| `SMTP_*` | Optional. Without it, confirmation emails are logged to the console |

## Paystack
1. Put your test keys in `.env`.
2. **Webhook:** in the Paystack dashboard set the webhook URL to `https://<public-url>/api/payments/webhook`. For local work expose port 5000 with a tunnel (`ngrok http 5000`). The redirect flow works without it, but the webhook confirms payments when a customer closes the tab before returning.
3. Test cards: https://paystack.com/docs/payments/test-payments

How a payment is confirmed (a redirect alone never marks anything paid):
1. Customer creates a booking/order, status `PENDING_PAYMENT`, held for `PENDING_EXPIRY_MINUTES`.
2. `POST /api/payments/initialize` creates a `PENDING` payment with a unique reference and initialises Paystack with the secret key.
3. Browser goes to Paystack, pays, returns to `/payment/callback?reference=...`.
4. The frontend calls `GET /api/payments/verify/:reference`; the backend asks Paystack directly and checks **reference, amount and currency**.
5. In one row-locked DB transaction the payment becomes `SUCCESS` and the booking `CONFIRMED` / order `PAID`. Redirect and webhook can race safely (idempotent).
6. The webhook (`x-paystack-signature`, HMAC-SHA512 over the raw body) runs the same routine.

## Cloudinary
Admins upload photos in the room and menu forms. The browser sends the file to `POST /api/uploads?folder=rooms|food`; the API streams it to Cloudinary and returns `{ url, publicId }`, stored with the room/item. Replaced or deleted images are removed from Cloudinary. Max 5 MB, images only.

## Double-booking protection
(1) Availability is checked in a transaction with the room row locked; (2) a PostgreSQL **exclusion constraint** (`bookings_no_overlap`) rejects overlapping `PENDING_PAYMENT`/`CONFIRMED`/`CHECKED_IN` bookings for a room even if application code is bypassed; (3) expired unpaid holds are released every minute. Same-day turnover is allowed.

## Project layout
Backend: `config/ models/ controllers/ routes/ middleware/ services/ validators/ utils/ scripts/`. Frontend: `components/ pages/ pages/admin/ context/ hooks/ services/ utils/`. All API calls live in `frontend/src/services`.

## API summary
Responses use `{ success, data, message?, pagination? }`; errors `{ success: false, message, errors? }`.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Rooms | `GET /api/rooms`, `/rooms/available`, `/rooms/:id`, `/rooms/:id/quote`; admin: `POST/PUT/DELETE`, `/rooms/types` |
| Bookings | `POST /api/bookings`, `GET /my-bookings`, `GET /:id`, `PATCH /:id/cancel`; admin: `GET /api/bookings`, `PATCH /:id/status` |
| Food | `GET /api/food`, `/food/categories`, `/food/:id`; admin: `POST/PUT/DELETE` items and categories |
| Food orders | `POST /api/food-orders`, `GET /my-orders`, `GET /:id`, `PATCH /:id/cancel`; admin: `GET /`, `PATCH /:id/status` |
| Payments | `POST /api/payments/initialize`, `GET /verify/:reference`, `GET /my-payments`, `POST /webhook` |
| Admin | `GET /api/admin/dashboard`, `/customers`, `/customers/:id`, `/bookings`, `/payments` |
| Uploads | `POST /api/uploads`, `DELETE /api/uploads` (admin) |

## Tests
```bash
cd backend
npm test           # unit tests
npm run test:e2e   # needs the seeded database; Paystack network calls are stubbed
```
The e2e test covers role-escalation attempts, cross-user authorization, quotes, concurrent bookings for one room (exactly one wins), adjacent dates, amount-mismatch rejection, idempotent verification, webhook signatures, status flows and server-side food pricing.

## Production notes
- `npm run build` in `frontend/` and serve `dist/`; set `VITE_API_URL`, `FRONTEND_URL` and `PAYSTACK_CALLBACK_URL` to real domains. Run the API behind HTTPS. Use live Paystack keys only in production environment variables.
- `npm run db:reset` **drops all data**.

## Known limitations
- **Refunds are not automated.** Cancelling paid items, or a payment that arrives after a hold expired and the room was re-booked (flagged in the payment notes), must be refunded in the Paystack dashboard.
- **Schema management** uses `sequelize.sync` plus a constraints script, not versioned `sequelize-cli` migrations. Adopt versioned migrations before changing a schema with live data.
- Seed photos are hotlinked from Unsplash for demo; replace with your own uploads. Landing copy/gallery: `frontend/src/components/landing/Sections.jsx`, `frontend/src/utils/site.js`.

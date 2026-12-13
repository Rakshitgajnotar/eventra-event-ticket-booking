# EVENTRA — Event Ticket Booking Platform

EVENTRA is a full-stack MERN Event Discovery & Ticket Booking Platform engineered for the Incubyte technical assessment. It pairs a clean light-themed React storefront and real-time analytics Admin Studio with a concurrency-safe Node.js/Express/MongoDB REST API.

---

## Key Features

- **Curated Event Discovery**: Editorial landing page with spotlight showcase, trending categories, featured/upcoming/popular sections, and newsletter subscription.
- **Advanced Search & Filtering**: Debounced search by event name, venue, category, or code, combined with category pills, price range, date window, sorting, and pagination.
- **Simulated Instant Booking & Digital Ticket Pass**: Authenticated seat reservation with real-time availability checks, total calculation, QR-encoded Official Digital Pass (`qrcode.react`), and print-ready ticket view (`window.print()`). *(Bookings use a simulated payment-free reservation workflow; no real payment gateway is processed.)*
- **Self-Service Booking History**: View confirmed/cancelled passes, reopen digital QR passes, and cancel upcoming reservations with atomic seat restoration.
- **Admin Studio & Analytics**: Dedicated dashboard layout powered by real MongoDB aggregations (`Total Events`, `Active Bookings`, `Confirmed Revenue` excluding cancelled bookings, `Available Seats`, `Booking Velocity`, `Revenue Trends`, `Revenue by Category`, and `Event Occupancy`), plus Event CRUD, Seat Capacity expansion, and Booking Ledger management.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 7, JavaScript, Tailwind CSS, shadcn-style UI primitives, Framer Motion, Lucide React, Axios, React Router DOM v7, Recharts, `qrcode.react` |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Zod, Helmet, CORS, `express-rate-limit`, Morgan |
| **Testing** | Jest, Supertest, `mongodb-memory-server` (`MongoMemoryReplSet`) |

---

## Application Architecture & Folder Structure

The backend follows a layered MVC + Service architecture where controllers stay thin and all business rules, transaction boundaries, and Mongoose queries reside in services.

```text
Incubyte/
├── backend/
│   ├── config/
│   │   ├── db.js                  # Mongoose MongoDB connection helper
│   │   └── env.js                 # Environment variable loader & production guards
│   ├── controllers/
│   │   ├── adminController.js     # Admin analytics & all-bookings endpoints
│   │   ├── authController.js      # Register, login, profile handlers
│   │   ├── bookingController.js   # Create, list my bookings, cancel handlers
│   │   └── eventController.js     # Listing, search, detail, CRUD, add-seats handlers
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification (protect) & RBAC (authorize)
│   │   ├── errorMiddleware.js     # Centralized safe JSON error formatter & 404 handler
│   │   └── validateMiddleware.js  # Zod schema validator middleware
│   ├── models/
│   │   ├── Booking.js             # Booking schema & indexes
│   │   ├── Event.js               # Event schema, categories & indexes
│   │   └── User.js                # User schema, bcrypt pre-save hook & comparePassword
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js          # Includes auth-specific rate limiter
│   │   ├── bookingRoutes.js
│   │   └── eventRoutes.js
│   ├── services/
│   │   ├── adminService.js        # MongoDB aggregations for dashboard & occupancy
│   │   ├── authService.js         # User registration, login, JWT issuance
│   │   ├── bookingService.js      # Transactional seat booking & cancellation
│   │   └── eventService.js        # Search/filter queries, CRUD, seat increments
│   ├── tests/
│   │   ├── unit/                  # Service-level unit tests
│   │   ├── admin.test.js
│   │   ├── auth.test.js
│   │   ├── bookings.test.js
│   │   ├── e2e.journey.test.js
│   │   ├── events.test.js
│   │   └── setup.js               # MongoMemoryReplSet lifecycle
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   ├── seedData.js            # 14 curated sample events
│   │   └── transaction.js         # Replica-set ACID transaction helper
│   ├── validators/                # Zod input schemas
│   ├── app.js                     # Express app configuration
│   ├── server.js                  # Server bootstrap
│   ├── seed.js                    # Full sample database seeder
│   ├── createAdmin.js             # Environment-controlled admin provisioning
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/            # Navbar, Footer, EventCard, FeaturedEventCard, CategoryCard, SearchBar, FilterSidebar, BookingModal, DigitalTicketModal, TicketQuantitySelector, BookingStatusBadge, DashboardSidebar, DashboardNavbar, StatCard, Charts, DataTable, ConfirmationDialog, Toast, LoadingSkeleton, EmptyState, ErrorBoundary, ProtectedRoute, ui/*
│   │   ├── context/               # AuthContext, ToastContext
│   │   ├── hooks/                 # useAuth, useToast, useDebounce
│   │   ├── layouts/               # MainLayout, DashboardLayout
│   │   ├── pages/                 # HomePage, ExploreEventsPage, EventDetailsPage, LoginPage, RegisterPage, MyBookingsPage, AdminDashboardPage, AdminEventsPage, AdminBookingsPage, NotFoundPage
│   │   ├── services/              # Axios client & domain services
│   │   └── utils/                 # Formatters & className utilities
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
├── prompts/                       # Exported AI conversation history directory
└── .gitignore
```

---

## Database Schema Overview

### `User`
- `name` (String, required)
- `email` (String, required, unique, lowercase)
- `password` (String, required, bcrypt-hashed, `select: false`)
- `role` (`'user' | 'admin'`, default `'user'`)
- `timestamps` (`createdAt`, `updatedAt`)

### `Event`
- `eventCode` (String, required, unique, uppercase)
- `name`, `description`, `category`, `venue`
- `date` (Date), `time` (String)
- `price` (Number `>= 0`)
- `totalSeats` (Integer `>= 1`), `availableSeats` (Integer `0..totalSeats`)
- `image` (URL), `featured` (Boolean)
- Indexes: `{ category: 1, date: 1 }`, `{ date: 1, price: 1 }`, text index on `name`, `venue`, `description`, unique index on `eventCode`.

### `Booking`
- `bookingReference` (String, unique, e.g. `EVB-XXXX-XXXXXX`)
- `user` (ObjectId ref `User`)
- `event` (ObjectId ref `Event`)
- `tickets` (Integer `1..20`)
- `totalPrice` (Number `>= 0`, snapshot of `event.price * tickets` at booking time)
- `bookingDate` (Date)
- `status` (`'confirmed' | 'cancelled'`, default `'confirmed'`)
- Indexes: `{ user: 1, bookingDate: -1 }`, `{ event: 1, status: 1 }`, `{ bookingDate: -1 }`.

---

## API Documentation

All responses follow a consistent JSON envelope:
```json
{ "success": true, "message": "...", "data": {} }
```
```json
{ "success": false, "message": "..." }
```

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public (rate-limited) | Register standard user (`201`) |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate & return JWT (`200`) |
| `GET` | `/api/auth/me` | Authenticated | Get current user profile |
| `GET` | `/api/events` | Public | List events with filters, sort, pagination |
| `GET` | `/api/events/search` | Public | Search events by name, venue, category, date, price |
| `GET` | `/api/events/:id` | Public | Event details + related events |
| `POST` | `/api/events` | Admin | Create event (`201`, `409` on duplicate `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details & capacity |
| `DELETE` | `/api/events/:id` | Admin | Delete event & mark confirmed bookings cancelled |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically increment `totalSeats` and `availableSeats` |
| `POST` | `/api/events/:id/book` | Authenticated | Concurrency-safe booking (`201` or `409`) |
| `GET` | `/api/bookings/me` | Authenticated | List bookings for logged-in user |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel before start & restore seats (`200` or `409`) |
| `GET` | `/api/admin/dashboard` | Admin | Aggregated KPIs, trends, occupancy, recent bookings |
| `GET` | `/api/admin/bookings` | Admin | Paginated, searchable booking ledger |

---

## Authentication, Booking Rules & Concurrency Control

- **Authentication & RBAC**: Passwords are hashed with `bcrypt` (`10` salt rounds). JWTs are verified in `protect` middleware; `authorize('admin')` enforces admin-only operations on the server. Public registration strictly assigns `role: 'user'` and rejects mass-assignment attempts.
- **Booking & Cancellation Rules**:
  - Ticket quantity must be a whole number `>= 1` (rejects `0`, negatives, and decimals with `400`).
  - Past events cannot be booked (`400`).
  - `totalPrice` is computed server-side from the event's ticket price at booking time.
  - Only the booking owner can cancel (`403` for other users), and only before the event starts (`400` after start).
- **Concurrent Booking Safety**:
  - `bookingService.createBooking` wraps seat deduction and booking creation in a MongoDB ACID transaction (`session.withTransaction`) combined with an atomic conditional update: `Event.findOneAndUpdate({ _id: eventId, availableSeats: { $gte: tickets } }, { $inc: { availableSeats: -tickets } }, { new: true, session })`.
  - If two users simultaneously request 4 and 3 tickets on a 5-seat event, only one succeeds (`201`) and the second receives `409 Conflict`—never overselling.
  - `cancelBooking` atomically transitions `{ status: 'confirmed' } -> 'cancelled'` inside a transaction before incrementing `availableSeats`, preventing double-restoration under simultaneous cancellation calls.

---

## Setup, Environment Variables & Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

**`backend/.env`**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eventra?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SEED_ADMIN_NAME=Elena Vance
SEED_ADMIN_EMAIL=admin@eventra.io
SEED_ADMIN_PASSWORD=Admin@123
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Local MongoDB Replica-Set Setup (if not using Atlas)
MongoDB Atlas runs as a replica set automatically. For local MongoDB:
```bash
mongod --replSet rs0 --dbpath /data/db
```
In `mongosh`:
```javascript
rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] })
```
Set `MONGODB_URI=mongodb://127.0.0.1:27017/eventra?replicaSet=rs0`.

### 3. Install, Seed & Run
```bash
# Backend
cd backend
npm install
npm run seed          # Seeds admin, demo users, 14 events, and 7 sample bookings
# OR create/promote admin only:
npm run create-admin
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Deployment Instructions

1. **Database**: Provision a MongoDB Atlas cluster, allow network access, and copy the connection string with `/eventra`.
2. **Backend (Render / Railway / Fly.io)**: Deploy `backend/` with `npm install` and `npm start`. Configure `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` pointing to your deployed frontend URL. Run `npm run seed` or `npm run create-admin` once.
3. **Frontend (Vercel / Netlify)**: Deploy `frontend/` with build command `npm run build` and output directory `dist`. Set `VITE_API_URL` to your deployed backend `/api` URL and configure SPA fallback rewrites (`/* -> /index.html`).

---

# Testing and Test Report

### Testing Frameworks & Tools
- **Backend**: Jest (`29.7.0`), Supertest (`7.0.0`), and `mongodb-memory-server` (`MongoMemoryReplSet` supporting real ACID transactions).
- **Frontend**: Vite production build verification (`npm run build`) and Playwright headless Chrome UI verification (`1440 × 900`).

### How to Execute Tests
```bash
# Run backend unit, integration, concurrency, and E2E journey tests
cd backend
npm test

# Run with coverage report
npm run test:coverage

# Verify frontend production build
cd ../frontend
npm run build
```

### Observed Results
- **Backend Suite**: **8/8 suites passed, 27/27 tests passed** (`86.3%` statements, `88.72%` lines).
- **Frontend Build**: Passed (`2530` modules transformed in `8.77 s`).
- **Full Report & Logs**: See [test-report.md](test-report.md), [test-results/backend-test-output.txt](test-results/backend-test-output.txt), and [test-results/build-output.txt](test-results/build-output.txt).

---

# Application Screenshots

### 1. Landing / Home Page
![EVENTRA Home](screenshots/01-home.png)

### 2. Explore Events (Search & Filter)
![Explore Events](screenshots/02-explore-events.png)

### 3. Event Details & Seat Selection
![Event Details](screenshots/03-event-details.png)

### 4. Login Page
![Login Page](screenshots/04-login.png)

### 5. Registration Page
![Registration Page](screenshots/05-register.png)

### 6. Booking Confirmation & Digital QR Pass
![Booking Confirmation](screenshots/06-booking-confirmation.png)

### 7. My Bookings
![My Bookings](screenshots/07-my-bookings.png)

### 8. Admin Dashboard (Analytics & Occupancy)
![Admin Dashboard](screenshots/08-admin-dashboard.png)

### 9. Admin Event Management (Events Studio)
![Event Management](screenshots/09-event-management.png)

---

# My AI Usage

### How Antigravity Was Used
- **Antigravity** was used as an interactive engineering and design assistant across three structured development phases:
  1. Initial MERN project scaffolding, Tailwind design tokens, and frontend UI component/page implementation.
  2. Backend REST API expansion, Zod validation schemas, MongoDB transaction + conditional update concurrency handling, and Jest/Supertest unit and integration tests.
  3. End-to-end frontend-backend integration, QR digital ticket implementation, Admin analytics refinement, and documentation preparation.

### How AI Helped
- Generated boilerplate and structured code across the MVC backend (`models`, `services`, `controllers`, `validators`, `routes`) and modular React components (`Navbar`, `EventCard`, `FilterSidebar`, `DigitalTicketModal`, Recharts `Charts`, `DataTable`).
- Accelerated TDD authoring by creating unit tests and Supertest integration tests including concurrent `Promise.all` booking/cancellation tests using `MongoMemoryReplSet`.

### What Was Reviewed, Modified, and Verified
- Manually configured MongoDB Atlas cluster, database user credentials, IP access rules, and environment secrets in `backend/.env` and `frontend/.env`.
- Reviewed and verified API routes, MongoDB Atlas seeding (`npm run seed`), automated Jest + Supertest test execution, Vite production builds, and application behavior.
- Exported and curated the repository submission artifacts (including `prompts/` conversation history and git commits).

### Impact on Development Workflow
- AI significantly reduced setup and UI iteration time, allowing focus on verification, database configuration, concurrency edge cases, and assessment alignment while validating all generated code through automated tests and builds.

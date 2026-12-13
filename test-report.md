# EVENTRA — Test Report

## 1. Testing Overview
- **Project Name**: EVENTRA — Event Ticket Booking Platform (MERN Stack)
- **Testing Framework**: Jest (`29.7.0`), Supertest (`7.0.0`), `mongodb-memory-server` (`10.1.4` / `MongoMemoryReplSet`)
- **Testing Date**: December 13, 2026
- **Testing Environment**:
  - OS: Windows
  - Node.js: `v24.15.0`
  - npm: `11.12.1`
  - Database (Automated Tests): Isolated in-memory MongoDB `7.0.24` Replica Set (`MongoMemoryReplSet`, WiredTiger)
  - Database (Live Runtime & UI Verification): MongoDB Atlas (`M0` replica set cluster)

---

## 2. Testing Tools
- **Jest**: Test runner, assertions, and code coverage reporter (`--runInBand --forceExit --coverage`).
- **Supertest**: HTTP assertions against the Express `app` (`backend/app.js`) without port conflicts.
- **MongoMemoryReplSet**: Real replica-set MongoDB instance supporting multi-document ACID transactions in automated tests.
- **Vite (`7.3.8`)**: Frontend production bundle verification (`npm run build`).
- **Playwright (`playwright-core`) + Headless Chrome**: Live desktop viewport (`1440 × 900`) end-to-end UI rendering and booking/admin flow screenshot verification.

---

## 3. Backend Testing

All backend test suites were executed via `npm run test:coverage` in `backend/`.

- **Authentication Tests (`tests/auth.test.js`, `tests/unit/authService.unit.test.js`)**:
  - Successful user registration (`201`), password hashing with `bcrypt`, and stripping client-supplied `role` (mass-assignment protection).
  - Duplicate email rejection (`409 Conflict`).
  - Successful login (`200`) returning JWT token without password hash.
  - Incorrect password rejection (`401 Unauthorized`).
  - Missing token and invalid JWT rejection (`401 Unauthorized`) on protected endpoints.
- **Event API Tests (`tests/events.test.js`, `tests/unit/eventService.unit.test.js`)**:
  - Admin event creation (`201`) and duplicate `eventCode` rejection (`409 Conflict`).
  - Role-based access control blocking regular users (`403 Forbidden`) from creating, updating, deleting, or adding seats to events.
  - Validation rejection (`400 Bad Request`) for past event dates, negative prices, and negative seat counts.
  - Event listing (`GET /api/events`) and search/filtering (`GET /api/events/search`) by event `name`, `venue`, `category`, `startDate`/`endDate`, and `minPrice`/`maxPrice`.
  - Admin event update (`PUT /api/events/:id`), seat floor protection against reducing `totalSeats` below booked seats, seat addition (`POST /api/events/:id/add-seats`), and event deletion (`DELETE /api/events/:id`).
- **Booking & Cancellation Tests (`tests/bookings.test.js`, `tests/unit/bookingService.unit.test.js`)**:
  - Single and multi-ticket booking (`201`) via `POST /api/events/:id/book`, accurate `availableSeats` decrement, and server-side `totalPrice` snapshot preserved even if event price changes later.
  - Validation rejection (`400`) for `0`, negative (`-2`), and decimal (`1.5`) ticket quantities.
  - Past-event booking rejection (`400`) and insufficient availability rejection (`409 Conflict`).
  - Owner-scoped booking retrieval (`GET /api/bookings/me`).
  - Cancellation ownership enforcement (`403 Forbidden` for another user), post-start cancellation rejection (`400`), double cancellation rejection (`409`), and atomic seat restoration on successful cancellation (`200`).
- **Concurrency Tests (`tests/bookings.test.js`)**:
  - Simultaneous booking requests (`Promise.all`: 4 tickets and 3 tickets requested concurrently on a 5-seat event) verified inside a real replica-set ACID transaction: exactly one succeeds (`201`) and one fails (`409`), never overselling.
  - Simultaneous cancellation requests (`Promise.all`) on the same booking: exactly one succeeds (`200`) and one fails (`409`), restoring seats only once.
- **Admin Analytics & End-to-End Journey (`tests/admin.test.js`, `tests/e2e.journey.test.js`)**:
  - Real MongoDB aggregation metrics (`totalEvents`, `totalBookings`, `confirmedBookings`, `cancelledBookings`, `totalRevenue`, `availableTickets`, `eventOccupancy`) excluding cancelled bookings from active counts and confirmed revenue.
  - Full 10-step User Flow and 8-step Admin Flow with backend RBAC verification.

---

## 4. Frontend Testing

- **Automated Frontend Unit Tests**: Not configured in `frontend/package.json` (`scripts`: `dev`, `build`, `preview`). No fabricated frontend test log was created.
- **Frontend Production Build (`npm run build`)**: Executed cleanly using Vite `7.3.8` (`2530` modules transformed, zero errors).
- **Live Browser Verification**: Verified 9 live pages/modals at `1440 × 900` against the running Express + MongoDB Atlas backend (`screenshots/01-home.png` through `screenshots/09-event-management.png`), including executing a real booking (`EVB-4145-550799`) and rendering the QR digital pass.

---

## 5. Test Execution Results

Exact terminal output preserved in [test-results/backend-test-output.txt](test-results/backend-test-output.txt).

| Metric | Result |
| --- | --- |
| **Test Suites Executed** | 8 |
| **Test Suites Passed** | 8 |
| **Total Tests Executed** | 27 |
| **Passed Tests** | 27 |
| **Failed Tests** | 0 |
| **Skipped Tests** | 0 |
| **Suite Status** | **PASS** (`28.686 s`) |

### Backend Code Coverage (Observed)

| Metric | Coverage |
| --- | --- |
| **Statements** | **86.3%** |
| **Branches** | **63.06%** |
| **Functions** | **88.73%** |
| **Lines** | **88.72%** |

---

## 6. Build & Connectivity Verification

- **Frontend Production Build** ([test-results/build-output.txt](test-results/build-output.txt)):
  - `vite build` succeeded in `8.77 s` (`2530 modules transformed`).
  - Generated split chunks: `dist/index.html` (`1.12 kB`), CSS (`44.35 kB`), `motion-vendor` (`141.27 kB`), `react-vendor` (`181.12 kB`), `index` (`229.04 kB`), `charts-vendor` (`417.81 kB`).
- **Backend Startup & MongoDB Connectivity**:
  - `node seed.js` connected to MongoDB Atlas and seeded 3 users, 14 events, and 7 sample bookings.
  - `nodemon server.js` started on port `5000` with live MongoDB Atlas connectivity; `GET /api/health` returned `200 OK` (`{"success":true,"message":"EVENTRA API is healthy"}`) and `GET /api/events?limit=3` returned `200 OK`.

---

## 7. Known Issues & Limitations

- **Frontend Unit Test Suite**: `frontend/` does not currently include a Jest or Vitest component test suite; frontend correctness is verified via Vite production bundling and live Playwright browser captures.
- **Local MongoDB Binary**: `mongod` is not installed on the local machine `PATH`, so running the backend locally requires a MongoDB Atlas URI (or installing MongoDB locally with `--replSet rs0`). Automated tests use `MongoMemoryReplSet` and run self-contained.

---

## 8. Final Testing Summary

All **8 backend test suites (27/27 tests)** passed with **88.72% line coverage**, verifying authentication, RBAC, event search/filtering, validation rules, atomic cancellations, and concurrency-safe transactions without overselling. The Vite frontend production build passed cleanly in `8.77 s`, and live end-to-end rendering across all 9 pages was verified and captured against the running MongoDB Atlas-backed server.

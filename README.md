# SwiftParcel — Courier Booking & Tracking System

**ITUE301 Advanced Web Development Frameworks** — Open-Book Practical Examination (Set A)
Charotar University of Science and Technology (CHARUSAT)
Roll number: **24IT090** · Batch: **B2** · Semester 5 · Date: 08/12/2026

SwiftParcel is a courier platform where customers book parcels and track their status, delivery agents
move parcels through the delivery flow, and frequently read data is served quickly without blocking the API.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite (JavaScript/JSX), react-router-dom, plain CSS |
| Backend | Express 5 (CommonJS), jsonwebtoken, bcrypt, cors, dotenv |
| Database | MongoDB with Mongoose |

## Repository layout

```
itue301-exam-24IT090-B2/
├── frontend/                  React app (Vite)
│   ├── index.html             HTML shell that mounts React
│   ├── vite.config.js         Vite config (React plugin, port 5173)
│   └── src/
│       ├── main.jsx           Entry point: BrowserRouter + AuthProvider + App
│       ├── App.jsx            Route table (/ , /book , /my-parcels , /agent)
│       ├── index.css          Global plain-CSS styles
│       ├── components/        NavBar, ParcelCard, ProtectedRoute
│       ├── pages/             LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
│       ├── context/           AuthContext ({ customer, token, role, login, logout })
│       └── utils/             charge.js (₹50 + ₹20 × kg, ×1.5 express)
└── backend/                   Express REST API
    ├── server.js              App setup, middleware order, MongoDB connect, listen
    ├── .env.example           Template for MONGO_URI, JWT_SECRET, PORT
    ├── config/db.js           Mongoose connection
    ├── models/                Customer, Hub, Parcel schemas
    ├── controllers/           authController, hubController, parcelController
    ├── routes/                authRoutes, hubRoutes, parcelRoutes (/api/v1/...)
    ├── middleware/            requestLogger, authGuard, authorize, validateParcel,
    │                          notFound, errorHandler
    └── utils/parcel.js        calculateCharge, generateTrackingId
```

## Run the frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

`frontend/.env` holds `VITE_API_URL`, the Express base URL **including** `/api/v1`. Only variables starting with
`VITE_` reach the browser. The real `.env` is gitignored; `frontend/.env.example` is committed.

The backend must be running on port 5000 for login, booking and the parcel list to work.
Open http://localhost:5173 in the browser.

## Run the backend

```bash
cd backend
npm install
npm start          # node server.js
```

The API starts on `http://localhost:5000` and logs:

```
MongoDB connected
SwiftParcel API listening on port 5000
```

For auto-restart during development use `npm run dev` (nodemon).

## Seed the demo hubs

```bash
cd backend
npm run seed
```

`backend/seed.js` upserts three hubs by name, so running it again never creates duplicates:

| Hub | City | Pincode | isOperational |
|---|---|---|---|
| Ahmedabad Hub | Ahmedabad | 380001 | true |
| Vadodara Hub | Vadodara | 390001 | true |
| Surat Hub | Surat | 395003 | **false** (cannot be used as an origin) |

## Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in real values:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/swiftparcel
JWT_SECRET=<a long random string>
PORT=5000
```

`.env` is listed in `.gitignore` and must never be committed; only `.env.example` is committed.

## MongoDB setup

1. Create a free cluster on MongoDB Atlas (or run MongoDB locally).
2. Create a database user with read/write access and allow your IP address.
3. Create a database named `swiftparcel` and put its connection string in `MONGO_URI`
   (keep `/swiftparcel` as the database name in the URI).
4. The three collections `Customer`, `Hub` and `Parcel` are created automatically on first write.
5. Run `npm run seed` (see above) to insert the three hub documents.
6. Agent accounts are not created through the API (registration always creates a `customer`).
   Register normally, then in Atlas/Compass change that document's `role` to `"agent"` and log in again
   to receive a token that contains the agent role.
7. Confirm the indexes in Atlas → **Browse Collections** → `swiftparcel` → `Parcel` → **Indexes**:
   `_id_`, `trackingId_1` (unique) and the compound `customerId_1_createdAt_-1`.

A full click-by-click walkthrough (account, cluster, user, IP allowlist, connection URL) is in
[`MONGODB_ATLAS_SETUP.md`](./MONGODB_ATLAS_SETUP.md).

## Database validation and error mapping

| Rule | Where | Response |
|---|---|---|
| Missing / empty name, email, password | controller + schema | 400 with `errors: []` |
| Email format, phone 10 digits | controller | 400 |
| Duplicate email | controller check + unique index (code 11000) | 409 "Email already registered" |
| `weightKg` outside 0.1–30 (`min`/`max`) | schema | 400 with `errors: []` |
| `pincode` not exactly 6 digits (`match`) | schema | 400 with `errors: []` |
| Invalid ObjectId in a URL (`CastError`) | error handler | 400 "Invalid value for _id" |
| Unknown or non-operational origin hub | controller | 400 with a specific message |
| Cancelling a parcel that is not `booked` | controller | 400 "Only booked parcels can be cancelled" |
| Backwards / skipped / cancelled status move | controller (`FLOW` array) | 400 "Invalid status change" |

## API reference (base URL `http://localhost:5000/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer (bcrypt hash, role always `customer`) |
| POST | `/auth/login` | Public | Verify password, issue a JWT with `id` and `role` (expires in 1h) |
| GET | `/hubs` | Public | List all hubs |
| PATCH | `/hubs/:id` | Agent | Toggle `isOperational` (`{ "isOperational": true }`) |
| POST | `/parcels` | Customer | Book a parcel (charge computed on the server) |
| GET | `/parcels/my` | Customer | List the logged-in customer's parcels |
| PATCH | `/parcels/:id/cancel` | Owner (customer) | Cancel own parcel |
| PATCH | `/parcels/:id/status` | Agent | Set the parcel status (`{ "status": "in-transit" }`) |

Response shapes:

```json
{ "success": true, "data": { } }
{ "success": false, "message": "..." }
{ "success": false, "message": "...", "errors": ["..."] }
```

Protected requests need the header `Authorization: Bearer <token>`.
Status codes used: 200, 201, 400, 401, 403, 404, 409, 500.

## Charge rule

`charge = (₹50 + ₹20 × weightKg)`, multiplied by `1.5` for express and rounded to the nearest rupee.
Example: 2 kg express = (50 + 40) × 1.5 = **₹135**. The server always recomputes the charge and ignores any
`charge` or `status` sent by the client.

## Performance evidence: lazy loading (Task 2)

`npm run build` was run twice on the same code: first with `AgentPanel` imported normally, then after switching it
to `React.lazy` + `Suspense`.

| Build | Main JS bundle | AgentPanel chunk |
|---|---|---|
| Before lazy loading (static import) | **269.18 kB** (gzip 85.19 kB) | not emitted |
| After lazy loading (`React.lazy` + `Suspense`) | **270.88 kB** (gzip 85.86 kB) | **0.28 kB** (gzip 0.22 kB) |

Raw build output:

```
# before
dist/assets/index-BKlj1Wy6.js      269.18 kB │ gzip: 85.19 kB

# after
dist/assets/index-DQBYu7BW.js      270.88 kB │ gzip: 85.86 kB
dist/assets/AgentPanel-BcMiPc3z.js   0.28 kB │ gzip:  0.22 kB
```

Interpretation, honestly: the main bundle grew by **1.70 kB**, because the `React.lazy`/`Suspense` runtime that the
main bundle must contain is larger than the tiny AgentPanel page it removed (0.28 kB). The real benefit is the
separate chunk: the browser does not download or parse the agent page until an agent opens `/agent`, and for a
larger panel the saving in the initial bundle would grow with the panel's size.

## Richardson Maturity Model

**Level 2.** Every resource has its own URI under `/api/v1` (`/auth`, `/hubs`, `/parcels`) and each one uses the
proper HTTP method and status code (`GET` 200, `POST` 201, validation 400, auth 401, role/owner 403, missing 404,
duplicate 409). It is not Level 3 because responses contain no hypermedia links (HATEOAS) telling the client
which actions are available next.

## Frontend routes (Task 1)

| Route | Component | Access |
|---|---|---|
| `/` | LoginPage | Public (logged-in users are redirected by role) |
| `/book` | BookParcelPage | Protected, customer only |
| `/my-parcels` | MyParcelsPage | Protected, customer only |
| `/agent` | AgentPanel | Protected, agent only |

## Backend setup notes

- Middleware order: `requestLogger` → `cors()` → `express.json()` → routers → 404 handler → error handler.
- `requestLogger` prints `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`.
- Registration ignores any `role` sent by the client; a duplicate email returns 409.
- API testing is done manually in Postman/Thunder Client (see the test list in the report).

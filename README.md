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
| Backend (Task 3 onwards) | Express.js |
| Database (Task 4 onwards) | MongoDB with Mongoose |
| Auth | jsonwebtoken + bcrypt |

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
│       ├── components/
│       │   ├── NavBar.jsx         Role-based links + Logout (hidden when logged out)
│       │   ├── ParcelCard.jsx     Presentational parcel card (badge, EXPRESS tag, Cancel)
│       │   └── ProtectedRoute.jsx Route guard: token + role checks
│       ├── pages/
│       │   ├── LoginPage.jsx      Login / Register toggle
│       │   ├── BookParcelPage.jsx Booking form + live charge estimate
│       │   ├── MyParcelsPage.jsx  Customer parcel list
│       │   └── AgentPanel.jsx     Agent placeholder page
│       ├── context/
│       │   └── AuthContext.jsx    { customer, token, role, login(), logout() }
│       └── utils/
│           └── charge.js          Charge rule: ₹50 + ₹20 × kg, ×1.5 express
└── backend/                   Express API (added in Task 3)
```

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in the browser.

To build the production bundle:

```bash
cd frontend
npm run build
```

## Charge rule

`charge = (₹50 + ₹20 × weightKg)` and the total is multiplied by `1.5` for express, rounded to the nearest rupee.
Example: 2 kg express = (50 + 40) × 1.5 = **₹135**.

## Routes (Task 1)

| Route | Component | Access |
|---|---|---|
| `/` | LoginPage | Public (logged-in users are redirected by role) |
| `/book` | BookParcelPage | Protected, customer only |
| `/my-parcels` | MyParcelsPage | Protected, customer only |
| `/agent` | AgentPanel | Protected, agent only |

## Backend setup

Added in Task 3 (Express API) and Task 4 (MongoDB with Mongoose).

# Hydrogen Tracker

A MERN stack app for digital tracking of hydrogen production, storage, transportation, deliveries, and customer demand forecasting.

## Stack
- MongoDB + Mongoose
- Express.js + Node.js
- React (Vite) + React Router
- Socket.io (live shipment tracking, storage alerts)
- Recharts (demand forecast chart)
- React-Leaflet (live GPS map, simulated movement)

## Project structure
```
hydrogen-tracker/
  backend/    Express API, MongoDB models, GPS simulator, seed script
  frontend/   React dashboards (Producer, Logistics, Customer, Admin)
```

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET if needed
npm run seed               # populates demo users, tanks, customers, shipment, history
npm run dev                 # starts API on http://localhost:5000
```

Requires a running MongoDB instance. Easiest options:
- Local MongoDB (`mongod` running on default port), or
- A free MongoDB Atlas cluster — paste its connection string into `MONGO_URI`

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env      # points VITE_API_URL at the backend
npm run dev                 # starts the app on http://localhost:5173
```

### 3. Log in
After seeding, use any of these (password `password123` for all):
| Role | Email |
|---|---|
| Producer | producer@demo.com |
| Logistics | logistics@demo.com |
| Customer | customer@demo.com |
| Admin | admin@demo.com |

## How the demo flows
1. Log in as **producer** → log a new production batch → watch the storage gauge tick up.
2. Log in as **logistics** → dispatch a shipment from a tank to a customer → storage decrements immediately.
3. The shipment automatically starts moving along its route every few seconds (simulated GPS via `setInterval` + Socket.io) — watch it live on the map.
4. When it reaches the last waypoint it's auto-marked **delivered**, and a delivery record is created.
5. Log in as **customer** → see the shipment tracked live and delivery history building up.
6. Log in as **admin** → see totals across the system and the demand forecast chart (linear projection from delivery history).

## Notes
- GPS is simulated (straight-line interpolated waypoints), not real hardware — see `backend/utils/gpsSimulator.js`.
- Forecasting is a simple linear regression over daily delivery totals — see `backend/utils/forecast.js`. Swap in a real ML service later if needed.
- Role-based access is enforced both in the API (`middleware/auth.js`) and in the frontend router (`App.jsx`).

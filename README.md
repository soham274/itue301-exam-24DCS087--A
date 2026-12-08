# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301 – Advanced Web Development Frameworks (CHARUSAT)  
**Exam Set:** Set A (External Practical Examination)  
**Repository:** `itue301-exam-24DCS087-A` (`https://github.com/soham274/itue301-exam-24DCS087--A`)

---

## 1. Project Description

SwiftParcel is a full-stack courier booking and parcel tracking application. Registered customers can browse operational dispatch hubs, book standard or express parcels with real-time price estimation, view and filter their booked parcels, and cancel bookings that have not yet been dispatched. Dispatch agents authenticate into a lazy-loaded Agent Panel to update parcel delivery statuses sequentially and manage hub availability.

---

## 2. Technology Stack

**Frontend:** React 18, Vite 5, React Router DOM 6, React Context API (`useState`, `useEffect`), `React.lazy` & `Suspense`, `fetch` API, plain CSS.  
**Backend:** Node.js, Express.js, MongoDB, Mongoose, `bcrypt`, `jsonwebtoken`, `dotenv`, `node-cache`, Node.js `events` (`EventEmitter`), `cors`.  
**Database:** MongoDB (`Customer`, `Hub`, `Parcel` collections).

---

## 3. Folder Structure

```text
swiftparcel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── seed/
│   │   ├── seedHubs.js
│   │   └── seedAgent.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── report/
├── PROJECT_EXPLANATION.md
├── README.md
└── .gitignore
```

---

## 4. MongoDB Setup

1. Ensure MongoDB is installed and running locally on `127.0.0.1:27017` (for example, Windows MongoDB Server service or `mongod --dbpath <path>`).
2. Configure `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel` in `backend/.env`.

---

## 5. Environment Variables

### Backend (`backend/.env.example`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
AGENT_EMAIL=agent@swiftparcel.local
AGENT_PASSWORD=replace_with_agent_password
```

### Frontend (`frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000
```

> Copy `.env.example` to `.env` in both `backend/` and `frontend/` and fill in your local secrets. Never commit `.env` files.

---

## 6. Installation & Run Commands

### Backend
```bash
cd backend
npm install
npm start
```
The Express server starts on `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173`.

---

## 7. Seed Instructions

Run both scripts from inside the `backend/` folder after configuring `backend/.env`:

### Seed Hubs (creates 3 hubs; 1 with `isOperational: false`)
```bash
node seed/seedHubs.js
```

### Seed Agent (creates `role: 'agent'` directly in MongoDB with `bcrypt` hash)
Using `.env` values (`AGENT_EMAIL` and `AGENT_PASSWORD`):
```bash
node seed/seedAgent.js
```
Or passing credentials via CLI arguments:
```bash
node seed/seedAgent.js agent@swiftparcel.local YourStrongPassword
```

---

## 8. API Endpoints (8 Endpoints Only)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT token |
| `GET` | `/api/v1/hubs` | Public | List all hubs (`node-cache` key `hubs:all`, TTL 60s) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Update hub details and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate hub, calculate charge, save parcel, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels sorted newest first with populated hub |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel (403 if not owner, 400 if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status along `booked -> in-transit -> out-for-delivery -> delivered` |

---

## 9. Richardson Maturity Model

SwiftParcel reaches **Level 2** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) together with semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia navigation links.

---

## 10. Lazy Loading Bundle Size Comparison

Measured using `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle File | Raw Size | Gzip Size |
|---|---|---|---|
| **Before `React.lazy` (eager import)** | `dist/assets/index-DtxZ_fuQ.js` | `178.85 kB` | `57.16 kB` |
| **After `React.lazy` + `Suspense`** | `dist/assets/index-Cg_9Hhdq.js` + `dist/assets/AgentPanel-DW2W4k_0.js` | `178.17 kB` (main) / `1.98 kB` (AgentPanel chunk) | `57.34 kB` (main) / `0.95 kB` (AgentPanel chunk) |

Actual Vite build output after adding `React.lazy()` and `Suspense`:
```text
dist/index.html                       0.43 kB │ gzip:  0.29 kB
dist/assets/index-960ZddDL.css        6.63 kB │ gzip:  1.75 kB
dist/assets/AgentPanel-DW2W4k_0.js    1.98 kB │ gzip:  0.95 kB
dist/assets/index-Cg_9Hhdq.js       178.17 kB │ gzip: 57.34 kB
```

---

## 11. Cache MISS / HIT Measurements (`GET /api/v1/hubs`)

Measured against local Express (`localhost:5000`) and local MongoDB (`127.0.0.1:27017`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | `28.32 ms` | `1.92 ms` |
| 2 | `12.46 ms` | `12.81 ms` |
| 3 | `13.08 ms` | `13.08 ms` |
| **Average** | **`17.95 ms`** | **`9.27 ms`** |

*(Server-side `requestLogger` execution times were `1–6 ms` on cache MISS vs `0 ms` on cache HIT.)*

**Interpretation:** Average `X-Cache: HIT` response time (`9.27 ms`) is nearly twice as fast as average `X-Cache: MISS` (`17.95 ms`) because cache hits serve hubs directly from RAM via `node-cache` instead of querying MongoDB.

---

## 12. Scaling Analysis (3 Instances Behind a Load Balancer)

If SwiftParcel runs as three Node.js instances behind a load balancer, `node-cache` becomes inconsistent because each instance maintains its own isolated in-memory cache—updating a hub on Instance 1 only deletes `hubs:all` on Instance 1, leaving Instances 2 and 3 serving stale data until their 60-second TTL expires. Similarly, an in-process `EventEmitter` only notifies listeners inside the single Node.js process that emitted the event and cannot deliver events across separate server instances. To scale horizontally while keeping services **stateless**, `node-cache` should be replaced with a shared external cache such as **Redis**, and the in-process `EventEmitter` should be replaced with a distributed message broker such as **RabbitMQ**, **Apache Kafka**, or **Redis Pub/Sub**.

---

## 13. Testing Instructions

1. **Database & Seeds:** Run `node seed/seedHubs.js` and `node seed/seedAgent.js` in `backend/`.
2. **Backend API (Postman / Thunder Client):**
   - `GET /api/v1/hubs`: verify `X-Cache: MISS` on first request and `X-Cache: HIT` on subsequent requests within 60s.
   - `POST /api/v1/auth/register` & `POST /api/v1/auth/login`: register a customer and obtain a JWT token.
   - `POST /api/v1/parcels`: test valid booking (`201`), invalid `weightKg` (`400` from `validateParcel` or Mongoose `ValidationError`), and inactive hub (`400`). Check backend console to verify `[POST] /api/v1/parcels [201]` logs before `[NOTIFY] done`.
   - `PATCH /api/v1/parcels/:id/cancel`: verify owner succeeds (`200`), non-owner gets `403`, and non-booked gets `400`.
   - `PATCH /api/v1/parcels/:id/status` & `PATCH /api/v1/hubs/:id`: log in as seeded agent and test status transitions and cache invalidation.
3. **Frontend (Browser + DevTools):**
   - Start frontend (`npm run dev`), register/log in at `/`, book a parcel at `/book` (observe live estimate), view/filter/cancel at `/my-parcels`.
   - Open Chrome DevTools -> **Network** -> **Slow 3G**, log in as agent, and open `/agent` to observe `Loading agent tools...` and the separate `AgentPanel-*.js` chunk loading on demand.

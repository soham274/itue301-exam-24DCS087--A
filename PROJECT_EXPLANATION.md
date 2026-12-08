# SwiftParcel — Complete Project Explanation & Viva Guide

> Written in simple, beginner-friendly language to help you explain every part of **SwiftParcel Courier Booking & Tracking System** during your ITUE301 External Practical Viva.

---

## 1. What SwiftParcel Does

**SwiftParcel** is a full-stack courier booking and tracking web application.
- **Customers** can register, log in, view dispatch hubs, book new parcels (choosing standard or express service with a live price estimate), view all their booked parcels, filter them by status, and cancel a parcel while it is still in `booked` state.
- **Agents** (logged in with an `agent` role account created directly in MongoDB) can access the lazy-loaded **Agent Panel** to update parcel delivery status step by step (`booked` -> `in-transit` -> `out-for-delivery` -> `delivered`) and update hub availability.

---

## 2. Complete Project Architecture

SwiftParcel follows a **3-tier client-server architecture**:

```text
+---------------------------+        HTTP + JSON         +---------------------------+       Mongoose ODM       +---------------------------+
|   React Frontend (Vite)   |  <---------------------->  |  Express.js REST Backend  |  <-------------------->  |     MongoDB Database      |
|   http://localhost:5173   |   fetch() + Bearer JWT     |   http://localhost:5000   |     TCP / BSON           |  127.0.0.1:27017          |
+---------------------------+                            +---------------------------+                          +---------------------------+
                                                                   |          |
                                                       node-cache (60s)   EventEmitter ('parcel-booked')
                                                                          -> 2s async notification
```

---

## 3. How React, Express, and MongoDB Communicate

1. **React -> Express**: React uses the browser's `fetch()` API to send HTTP requests (`GET`, `POST`, `PATCH`) with JSON bodies and an `Authorization: Bearer <token>` header to Express endpoints under `/api/v1/...`.
2. **Express Middleware Pipeline**: Every request passes through `requestLogger`, `cors()`, `express.json()`, route-specific middleware (`authGuard`, `authorize`, `validateParcel`), and finally the route handler (or `notFoundHandler` / `errorHandler`).
3. **Express -> MongoDB**: Route handlers call Mongoose models (`Customer`, `Hub`, `Parcel`), which validate schemas and send queries to MongoDB.
4. **MongoDB -> Express -> React**: MongoDB returns documents; Express formats a clean JSON response with the right HTTP status code (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), and React updates component state (`useState`) to re-render the UI.

---

## 4. Every Important File and Its Purpose

### Backend (`backend/`)
- `server.js`: Application entry point. Loads `.env`, connects to MongoDB, registers the notification listener once, attaches middleware in exact order, and starts listening on `PORT`.
- `config/db.js`: Connects Mongoose to `MONGO_URI` from `.env`.
- `models/Customer.js`: Schema for customers and agents (`name`, `email`, `password` with `select: false`, `phone`, `role`).
- `models/Hub.js`: Schema for dispatch hubs (`name`, `city`, `pincode` 6-digit regex, `isOperational`).
- `models/Parcel.js`: Schema for parcels (`trackingId`, `customerId`, `originHubId`, `destinationCity`, `weightKg` 0.1–30, `serviceType`, `charge`, `status`, plus compound index `{ customerId: 1, createdAt: -1 }`).
- `middleware/requestLogger.js`: Global logger using `res.on('finish')` to print `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
- `middleware/authGuard.js`: Verifies the `Bearer` JWT token and attaches `req.user = { id, role }`, returning `401` on failure.
- `middleware/authorize.js`: Factory middleware `authorize(...roles)` returning `403` if `req.user.role` is not permitted.
- `middleware/validateParcel.js`: Validates `destinationCity`, `weightKg`, and `serviceType` before hitting MongoDB.
- `middleware/errorHandler.js`: Contains `notFoundHandler` (404) and `errorHandler` (maps `ValidationError` -> 400, `11000` -> 409, `CastError` -> 400, default -> 500 without leaking stack traces).
- `routes/authRoutes.js`: Implements `POST /api/v1/auth/register` and `POST /api/v1/auth/login`.
- `routes/hubRoutes.js`: Implements `GET /api/v1/hubs` (with `node-cache` `hubs:all`, TTL 60s, `X-Cache` header) and `PATCH /api/v1/hubs/:id` (agent-only, invalidates cache).
- `routes/parcelRoutes.js`: Implements `POST /api/v1/parcels`, `GET /api/v1/parcels/my`, `PATCH /api/v1/parcels/:id/cancel`, and `PATCH /api/v1/parcels/:id/status`.
- `events/parcelEvents.js`: Exports a single shared `EventEmitter` instance.
- `listeners/notificationListener.js`: Listens for `'parcel-booked'` and runs a non-blocking 2-second simulated SMS notification using `setTimeout`.
- `seed/seedHubs.js`: Seeds 3 hubs (including 1 non-operational hub).
- `seed/seedAgent.js`: Creates/updates an `agent` user directly in MongoDB with a `bcrypt`-hashed password.

### Frontend (`frontend/src/`)
- `main.jsx`: Mounts React inside `<BrowserRouter>` and `<AuthProvider>`.
- `App.jsx`: Defines routes (`/`, `/book`, `/my-parcels`, `/agent`) and lazy-loads `AgentPanel` with `React.lazy()` and `<Suspense>`.
- `context/AuthContext.jsx`: Stores `{ customer, token, role }` and provides `login()` and `logout()`.
- `components/NavBar.jsx`: Top navigation bar using React Router `<Link>` (no page reload).
- `components/ProtectedRoute.jsx`: Blocks unauthenticated access (redirects to `/`) and non-agent access to `/agent` (redirects to `/my-parcels`).
- `components/ParcelCard.jsx`: Pure presentational card accepting 7 props (`trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, `onCancel`).
- `pages/LoginPage.jsx`: Login and customer registration forms.
- `pages/BookParcelPage.jsx`: Controlled booking form with render-time live charge estimate.
- `pages/MyParcelsPage.jsx`: Fetches customer parcels, supports client-side status filtering, 401 auto-logout, and local-state parcel cancellation.
- `pages/AgentPanel.jsx`: Lazy-loaded page for agents to advance parcel status.

---

## 5. Summary of All Five Examination Tasks

- **Task 1 (Practicals 1 & 2 — React Architecture, Routing & State)**: Built 4 pages, `NavBar`, `ProtectedRoute`, reusable `ParcelCard` (7 props, colour-map, conditional `EXPRESS` & `Cancel`), React Router routes, `AuthContext`, controlled booking form, and render-time charge estimate.
- **Task 2 (Practicals 3, 6 & 8 — API Consumption, Lazy Loading & Performance)**: Built `MyParcelsPage` (`parcels`, `loading`, `error`, 401 handling, client-side `.filter()`, local-state cancel update), booking API integration, and `React.lazy` + `Suspense` for `AgentPanel` with real before/after build measurements.
- **Task 3 (Practicals 4 & 7 — Express REST API, Middleware & JWT)**: Built the exact 8 REST endpoints, `bcrypt` password hashing, 1-hour JWT tokens, `requestLogger`, `authGuard`, `authorize`, `validateParcel`, 404 handler, and global `errorHandler`.
- **Task 4 (Practical 5 — MongoDB, Mongoose & Business Rules)**: Built `Customer`, `Hub`, and `Parcel` schemas with validation and compound index, seed scripts, hub operational checks, server-side charge calculation, tracking ID generation, owner-only cancel, strict `FLOW` status transitions, `.populate()`, and DB error mapping.
- **Task 5 (Practicals 9 & 10 — Caching, Events & Scaling)**: Added `node-cache` (`hubs:all`, 60s TTL, `X-Cache: HIT/MISS`) with invalidation on `PATCH /api/v1/hubs/:id`, `EventEmitter` non-blocking 2s notification after `201` response, and multi-instance scaling analysis.

---

## 6. Important Code Sections Explained Line by Line

### A. Derived Estimate During Render (`BookParcelPage.jsx`)
```js
const numericWeight = Number(weightKg);
const validWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0;
const estimate = Math.round(
  (50 + 20 * validWeight) * (serviceType === 'express' ? 1.5 : 1)
);
```
1. Converts the string input `weightKg` into a number.
2. Uses `0` if the input is empty or invalid so we never display `NaN`.
3. Applies `50 + 20 * weight`, multiplies by `1.5` for `express`, and rounds to the nearest rupee directly during render without needing extra `useState`.

### B. Middleware Registration Order (`server.js`)
```js
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
```
1. `requestLogger` runs first so it times the entire request until `res.on('finish')`.
2. `cors` exposes `X-Cache` to browsers and `express.json()` parses JSON bodies.
3. Routes handle valid endpoints.
4. `notFoundHandler` catches anything that matched no route.
5. `errorHandler` (with 4 arguments `(err, req, res, next)`) sits last to catch errors passed via `next(error)`.

### C. Strict Status Transition (`parcelRoutes.js`)
```js
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const currentIndex = FLOW.indexOf(parcel.status);
const nextIndex = FLOW.indexOf(status);
if (currentIndex === -1 || nextIndex === -1 || nextIndex !== currentIndex + 1) {
  return res.status(400).json({ success: false, message: '...' });
}
```
1. `FLOW` defines the only valid forward sequence.
2. `currentIndex === -1` blocks cancelled parcels from re-entering the flow.
3. `nextIndex !== currentIndex + 1` blocks skipping steps, going backwards, or setting invalid values.

---

## 7. Core Concepts Explained Simply

### FRONTEND CONCEPTS

- **Concept**: Components
  - **What it is**: Independent, reusable JavaScript functions that return JSX UI.
  - **What it does**: Breaks a web page into small, manageable pieces.
  - **Where it is used in SwiftParcel**: `NavBar.jsx`, `ParcelCard.jsx`, `ProtectedRoute.jsx`, and all 4 pages.
  - **Why we use it**: Keeps code organized, readable, and easy to maintain.
  - **Simple real-world example**: Like LEGO bricks—each brick is simple, and snapping them together builds a house.

- **Concept**: Props
  - **What it is**: Read-only inputs passed from a parent component to a child component.
  - **What it does**: Gives a component the data it needs to display.
  - **Where it is used in SwiftParcel**: `MyParcelsPage` passes 7 props (`trackingId`, `destinationCity`, etc.) to `ParcelCard`.
  - **Why we use it**: Lets the same component display different data.
  - **Simple real-world example**: Like filling different names on the same printed wedding invitation template.

- **Concept**: Reusable components
  - **What it is**: A single UI component designed to be rendered many times with different props.
  - **What it does**: Avoids duplicating HTML/JSX for repeated items.
  - **Where it is used in SwiftParcel**: `ParcelCard.jsx` renders every parcel in `MyParcelsPage.jsx`.
  - **Why we use it**: One change to `ParcelCard` updates every parcel card on screen.
  - **Simple real-world example**: A rubber stamp used on 50 envelopes.

- **Concept**: Callback props
  - **What it is**: A function passed down as a prop from parent to child.
  - **What it does**: Lets a child notify the parent when a user clicks something.
  - **Where it is used in SwiftParcel**: `onCancel` passed to `ParcelCard`, called as `onCancel(trackingId)`.
  - **Why we use it**: Keeps `ParcelCard` purely visual without calling APIs directly.
  - **Simple real-world example**: A doorbell button (child) rings the bell inside the house (parent) so the homeowner opens the door.

- **Concept**: Conditional rendering
  - **What it is**: Showing or hiding UI elements based on a condition.
  - **What it does**: Renders elements only when a condition is true (`&&` or ternary `? :`).
  - **Where it is used in SwiftParcel**: Showing `EXPRESS` badge only when `serviceType === 'express'`, and `Cancel` button only when `status === 'booked'`.
  - **Why we use it**: Prevents invalid actions and clutter on screen.
  - **Simple real-world example**: A "Cancel Order" button appearing only before food is dispatched.

- **Concept**: Colour-map object
  - **What it is**: A plain JavaScript object mapping status strings to colour names.
  - **What it does**: Looks up badge colours in O(1) without long `if/else` chains.
  - **Where it is used in SwiftParcel**: `STATUS_COLORS` in `ParcelCard.jsx` (`booked: 'blue'`, etc.).
  - **Why we use it**: Clean, readable, and easy to extend.
  - **Simple real-world example**: A traffic light chart telling drivers red = stop, green = go.

- **Concept**: React Router
  - **What it is**: A client-side routing library for React.
  - **What it does**: Matches the browser URL (`/book`, `/my-parcels`, `/agent`) to React page components.
  - **Where it is used in SwiftParcel**: `<BrowserRouter>` in `main.jsx` and `<Routes>/<Route>` in `App.jsx`.
  - **Why we use it**: Enables multi-page navigation inside a Single Page Application (SPA).
  - **Simple real-world example**: Different TV channels on the same television screen without buying separate TVs.

- **Concept**: Link
  - **What it is**: A React Router component that replaces `<a>` for internal navigation.
  - **What it does**: Changes the URL and swaps components without reloading the whole page.
  - **Where it is used in SwiftParcel**: `NavBar.jsx` links to `/`, `/book`, `/my-parcels`, `/agent`.
  - **Why we use it**: Keeps React state and memory alive and makes navigation instant.
  - **Simple real-world example**: Switching tabs inside an app instead of closing and reopening the app.

- **Concept**: Protected routes
  - **What it is**: Wrapper components that check authentication or role before rendering a page.
  - **What it does**: Redirects unauthorized users using `<Navigate>`.
  - **Where it is used in SwiftParcel**: `ProtectedRoute.jsx` protecting `/book`, `/my-parcels`, and `/agent`.
  - **Why we use it**: Stops unauthenticated users or non-agents from opening restricted pages.
  - **Simple real-world example**: A security guard checking ID badges before letting staff into the server room.

- **Concept**: Context API
  - **What it is**: React's built-in way to share global data across the component tree without passing props through every level.
  - **What it does**: Provides `{ customer, token, role, login, logout }` to any component via `useAuth()`.
  - **Where it is used in SwiftParcel**: `AuthContext.jsx`.
  - **Why we use it**: `NavBar`, `ProtectedRoute`, `LoginPage`, `BookParcelPage`, `MyParcelsPage`, and `AgentPanel` all need auth data.
  - **Simple real-world example**: A school announcement speaker heard by every classroom at once.

- **Concept**: useState
  - **What it is**: A React Hook that stores changeable data inside a component.
  - **What it does**: Triggers a UI re-render whenever its setter function is called.
  - **Where it is used in SwiftParcel**: Form fields in `BookParcelPage`, `parcels/loading/error` in `MyParcelsPage`, auth state in `AuthContext`.
  - **Why we use it**: Keeps the UI automatically synchronized with user input and API data.
  - **Simple real-world example**: A scoreboard that updates the display every time a run is scored.

- **Concept**: useEffect
  - **What it is**: A React Hook for running side effects (like API calls) after a component renders.
  - **What it does**: Runs `fetch()` when `MyParcelsPage` or `BookParcelPage` mounts.
  - **Where it is used in SwiftParcel**: Loading hubs in `BookParcelPage.jsx` and loading parcels in `MyParcelsPage.jsx`.
  - **Why we use it**: Prevents API calls from firing infinitely on every re-render.
  - **Simple real-world example**: Turning on the classroom projector once as soon as the teacher walks in.

- **Concept**: Derived values
  - **What it is**: Values calculated directly from existing state during render instead of stored in a new `useState`.
  - **What it does**: Computes `estimate` from `weightKg` and `serviceType` on every render.
  - **Where it is used in SwiftParcel**: `const estimate = ...` in `BookParcelPage.jsx`.
  - **Why we use it**: Avoids out-of-sync state and unnecessary extra renders.
  - **Simple real-world example**: Reading your age from your birth date rather than storing two separate numbers that might disagree.

- **Concept**: fetch
  - **What it is**: The browser's built-in Promise-based HTTP client.
  - **What it does**: Sends `GET`, `POST`, and `PATCH` requests to the Express backend.
  - **Where it is used in SwiftParcel**: `LoginPage`, `BookParcelPage`, `MyParcelsPage`, `AgentPanel`.
  - **Why we use it**: Requires zero external dependencies and works natively in all browsers.
  - **Simple real-world example**: A waiter carrying your order slip from your table (frontend) to the kitchen (backend).

- **Concept**: Loading state
  - **What it is**: A boolean state (`loading`) tracking whether an API call is still running.
  - **What it does**: Shows `"Loading your parcels..."` while waiting, then hides it in `finally`.
  - **Where it is used in SwiftParcel**: `MyParcelsPage.jsx`.
  - **Why we use it**: Tells the user the app is working rather than frozen.
  - **Simple real-world example**: A spinning hourglass while a ticket is printing.

- **Concept**: Error state
  - **What it is**: A string state (`error`) holding a friendly message when an operation fails.
  - **What it does**: Displays `"Unable to load your parcels. Please try again."` on failure.
  - **Where it is used in SwiftParcel**: `LoginPage`, `BookParcelPage`, `MyParcelsPage`, `AgentPanel`.
  - **Why we use it**: Informs users clearly instead of failing silently.
  - **Simple real-world example**: An ATM screen saying "Network unavailable" instead of staying blank.

- **Concept**: React.lazy
  - **What it is**: A React function that dynamically imports a component only when needed.
  - **What it does**: Splits `AgentPanel` out of the main JavaScript bundle.
  - **Where it is used in SwiftParcel**: `const AgentPanel = React.lazy(() => import('./pages/AgentPanel'))` in `App.jsx`.
  - **Why we use it**: Customers never download agent-only code unless `/agent` is opened.
  - **Simple real-world example**: Only bringing out winter jackets from storage when winter actually arrives.

- **Concept**: Suspense
  - **What it is**: A React wrapper component that displays fallback UI while a lazy component loads.
  - **What it does**: Shows `"Loading agent tools..."` until the `AgentPanel` chunk finishes downloading.
  - **Where it is used in SwiftParcel**: Around `<AgentPanel />` in `App.jsx`.
  - **Why we use it**: Prevents a crash or blank screen during network download.
  - **Simple real-world example**: Showing a "Please wait, connecting..." screen while transferring a phone call.

- **Concept**: Code splitting
  - **What it is**: Breaking a large application bundle into smaller files loaded on demand.
  - **What it does**: Reduces initial page load time.
  - **Where it is used in SwiftParcel**: Splitting `AgentPanel` into its own JS file during `vite build`.
  - **Why we use it**: Improves startup speed, especially on slow networks (e.g., Slow 3G).
  - **Simple real-world example**: Downloading only Level 1 of a game first, and downloading Level 10 only if the player reaches it.

- **Concept**: Bundle chunks
  - **What it is**: Individual `.js` files generated by Vite inside `dist/assets/`.
  - **What it does**: Holds either the main app code (`index-*.js`) or a lazy-loaded route (`AgentPanel-*.js`).
  - **Where it is used in SwiftParcel**: Observed in `npm run build` output and Chrome DevTools Network tab.
  - **Why we use it**: Allows the browser to cache and fetch features independently.
  - **Simple real-world example**: Shipping a large bookshelf in 3 separate boxes instead of 1 giant crate.

---

### BACKEND CONCEPTS

- **Concept**: Node.js
  - **What it is**: A JavaScript runtime built on Chrome's V8 engine that runs JavaScript outside the browser.
  - **What it does**: Executes our backend server, scripts, and database tools.
  - **Where it is used in SwiftParcel**: Runs `server.js`, `seedHubs.js`, `seedAgent.js`.
  - **Why we use it**: Uses one language (JavaScript) across both frontend and backend, with fast non-blocking I/O.
  - **Simple real-world example**: Using electricity (same energy source) to power both lights and fans in a house.

- **Concept**: Express
  - **What it is**: A minimal, fast web framework for Node.js.
  - **What it does**: Simplifies routing, middleware chaining, and JSON responses.
  - **Where it is used in SwiftParcel**: `server.js` and `routes/*.js`.
  - **Why we use it**: Eliminates repetitive low-level Node `http` boilerplate.
  - **Simple real-world example**: Using a pre-built car chassis instead of welding raw metal pipes from scratch.

- **Concept**: REST API
  - **What it is**: An architectural style for APIs organized around resources (URLs) and standard HTTP methods.
  - **What it does**: Exposes predictable endpoints like `/api/v1/parcels` and `/api/v1/hubs`.
  - **Where it is used in SwiftParcel**: All 8 endpoints under `/api/v1/...`.
  - **Why we use it**: Any client (React, Postman, mobile app) can consume the same clean API.
  - **Simple real-world example**: A standardized restaurant menu where every dish has a clear name and price.

- **Concept**: HTTP methods
  - **What it is**: Verbs specifying what action to perform on a resource (`GET`, `POST`, `PATCH`).
  - **What it does**: `GET` reads data, `POST` creates new data, `PATCH` partially updates existing data.
  - **Where it is used in SwiftParcel**: `GET /hubs`, `POST /parcels`, `PATCH /parcels/:id/cancel`.
  - **Why we use it**: Clearly communicates intent and follows HTTP semantics.
  - **Simple real-world example**: Reading a file (`GET`), creating a new form (`POST`), editing one line on a form (`PATCH`).

- **Concept**: Request and response
  - **What it is**: `req` (incoming data from client) and `res` (outgoing data from server) objects in Express.
  - **What it does**: `req` carries headers, params, and body; `res` sends status codes, headers, and JSON.
  - **Where it is used in SwiftParcel**: Every middleware and route handler.
  - **Why we use it**: It is the core communication contract between client and server.
  - **Simple real-world example**: A letter you mail (`req`) and the reply letter sent back (`res`).

- **Concept**: Middleware
  - **What it is**: A function `(req, res, next)` that runs between receiving a request and sending the final response.
  - **What it does**: Logs requests, checks tokens, validates inputs, or catches errors.
  - **Where it is used in SwiftParcel**: `backend/middleware/*.js`.
  - **Why we use it**: Keeps security, logging, and validation separate from business logic.
  - **Simple real-world example**: Airport security checkpoints you pass through before boarding your flight.

- **Concept**: Middleware pipeline
  - **What it is**: The ordered chain of middleware functions executed one after another via `next()`.
  - **What it does**: Processes every request in a guaranteed sequence.
  - **Where it is used in SwiftParcel**: `server.js` (logger -> cors/json -> routes -> 404 -> errorHandler).
  - **Why we use it**: Order matters—logging must start first, and error handling must catch everything at the end.
  - **Simple real-world example**: A car wash assembly line: soap -> scrub -> rinse -> dry.

- **Concept**: requestLogger
  - **What it is**: Custom middleware that measures response time and logs request details.
  - **What it does**: Listens to `res.on('finish')` and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
  - **Where it is used in SwiftParcel**: `backend/middleware/requestLogger.js`.
  - **Why we use it**: Helps monitor API traffic and prove non-blocking execution times.
  - **Simple real-world example**: A reception register recording entry time, purpose, and exit time of every visitor.

- **Concept**: authGuard
  - **What it is**: Authentication middleware protecting private routes.
  - **What it does**: Reads the `Authorization: Bearer <token>` header, verifies the JWT, and sets `req.user = { id, role }`.
  - **Where it is used in SwiftParcel**: `backend/middleware/authGuard.js`.
  - **Why we use it**: Rejects unauthenticated requests with `401` before route handlers run.
  - **Simple real-world example**: Scanning a metro ticket at the turnstile before entering the platform.

- **Concept**: authorize
  - **What it is**: Role-based authorization middleware factory (`authorize('agent')`, `authorize('customer')`).
  - **What it does**: Checks whether `req.user.role` is in the allowed roles list; otherwise returns `403`.
  - **Where it is used in SwiftParcel**: `backend/middleware/authorize.js`.
  - **Why we use it**: Ensures customers cannot update hub status and agents cannot book customer parcels.
  - **Simple real-world example**: Even with a valid school ID card, only teachers can enter the staff room.

- **Concept**: bcrypt
  - **What it is**: A cryptographic password-hashing library.
  - **What it does**: Converts plain text passwords into salted, irreversible hashes (`bcrypt.hash`) and checks logins (`bcrypt.compare`).
  - **Where it is used in SwiftParcel**: `authRoutes.js` and `seed/seedAgent.js`.
  - **Why we use it**: Even if the database is leaked, attackers cannot read real passwords.
  - **Simple real-world example**: Turning a fruit into a smoothie—you can't un-blend it back into the original fruit, but you can match the recipe.

- **Concept**: Password hashing
  - **What it is**: One-way mathematical transformation of a password with a random salt.
  - **What it does**: Protects user passwords at rest in MongoDB.
  - **Where it is used in SwiftParcel**: Registration and agent seeding.
  - **Why we use it**: Plain-text password storage is a severe security vulnerability.
  - **Simple real-world example**: Grinding coffee beans—you verify it's the same beans by brewing, not by gluing grounds back together.

- **Concept**: JWT (JSON Web Token)
  - **What it is**: A digitally signed, compact token containing claims (`{ id, role }`) and an expiration time (`1h`).
  - **What it does**: Proves who the user is on every subsequent API request without server session storage.
  - **Where it is used in SwiftParcel**: Created in `authRoutes.js` (`/login`), verified in `authGuard.js`.
  - **Why we use it**: Enables stateless authentication across requests and servers.
  - **Simple real-world example**: A tamper-proof wristband given at a concert after checking your ticket once.

- **Concept**: Bearer token
  - **What it is**: An HTTP authentication scheme sent as `Authorization: Bearer <token>`.
  - **What it does**: Carries the JWT from the client to the server.
  - **Where it is used in SwiftParcel**: Sent by React `fetch()` and read by `authGuard.js`.
  - **Why we use it**: Standard HTTP way to attach token credentials to API calls.
  - **Simple real-world example**: Carrying a boarding pass in your hand—whoever "bears" (holds) the valid pass gets access.

- **Concept**: Authentication vs authorization
  - **What it is**: Authentication checks *who you are* (401 if failed); Authorization checks *what you are allowed to do* (403 if failed).
  - **What it does**: `authGuard` authenticates; `authorize` and ownership checks authorize.
  - **Where it is used in SwiftParcel**: `authGuard.js` (401) vs `authorize.js` and parcel owner check (403).
  - **Why we use it**: Separates identity verification from permission enforcement.
  - **Simple real-world example**: Showing your passport at the airport (authentication) vs having a VIP lounge pass (authorization).

- **Concept**: HTTP status codes
  - **What it is**: Standard 3-digit numbers in HTTP responses indicating outcome.
  - **What it does**: Tells the client whether a request succeeded or why it failed (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
  - **Where it is used in SwiftParcel**: All routes and `errorHandler.js`.
  - **Why we use it**: Lets frontend code and API tools react reliably (like logging out on `401`).
  - **Simple real-world example**: Exam grades or traffic signals giving instant, standardized feedback.

- **Concept**: Error handling
  - **What it is**: Centralized logic (`errorHandler.js`) that catches thrown or forwarded errors.
  - **What it does**: Converts internal/DB errors into clean JSON `{ success: false, message: "..." }`.
  - **Where it is used in SwiftParcel**: `backend/middleware/errorHandler.js`.
  - **Why we use it**: Never crashes the server or leaks internal file paths/stack traces to users.
  - **Simple real-world example**: A polite customer support desk translating internal factory problems into a clear message.

- **Concept**: 404 handler
  - **What it is**: Middleware placed right after all routes to catch unknown URLs.
  - **What it does**: Returns HTTP `404` JSON `{ success: false, message: "Route not found..." }`.
  - **Where it is used in SwiftParcel**: `notFoundHandler` in `errorHandler.js` and `server.js`.
  - **Why we use it**: Ensures invalid API URLs return structured JSON instead of Express's default HTML page.
  - **Simple real-world example**: A building directory saying "Room does not exist" instead of leaving you in a dark hallway.

---

### DATABASE CONCEPTS

- **Concept**: MongoDB
  - **What it is**: A NoSQL document-oriented database that stores data as JSON-like BSON documents.
  - **What it does**: Permanently stores customers, hubs, and parcels on disk.
  - **Where it is used in SwiftParcel**: Local MongoDB server at `mongodb://127.0.0.1:27017/swiftparcel`.
  - **Why we use it**: Fits JavaScript/JSON objects naturally with flexible, fast querying.
  - **Simple real-world example**: A filing cabinet where each folder holds a complete JSON sheet.

- **Concept**: Collections
  - **What it is**: Named groups of documents inside a MongoDB database (like tables in SQL).
  - **What it does**: Organizes `customers`, `hubs`, and `parcels` separately.
  - **Where it is used in SwiftParcel**: Created automatically by Mongoose models `Customer`, `Hub`, `Parcel`.
  - **Why we use it**: Keeps unrelated data neatly separated.
  - **Simple real-world example**: Separate drawers labeled "Customers", "Hubs", and "Parcels".

- **Concept**: Documents
  - **What it is**: Individual JSON/BSON records stored inside a collection (like rows in SQL).
  - **What it does**: Represents one customer, one hub, or one parcel with an `_id`.
  - **Where it is used in SwiftParcel**: Every saved parcel, hub, and customer record.
  - **Why we use it**: Stores all attributes of a single entity together.
  - **Simple real-world example**: One filled-out courier receipt inside the "Parcels" drawer.

- **Concept**: Mongoose
  - **What it is**: An ODM (Object Data Modeling) library for MongoDB and Node.js.
  - **What it does**: Adds schemas, validation, relationships (`populate`), and clean JS methods on top of MongoDB.
  - **Where it is used in SwiftParcel**: `config/db.js`, `models/*.js`, `routes/*.js`.
  - **Why we use it**: MongoDB itself is schemaless; Mongoose prevents bad or missing data from entering the DB.
  - **Simple real-world example**: A strict form-checker standing before the filing cabinet.

- **Concept**: Schema
  - **What it is**: A blueprint defining field names, types, defaults, and validation rules for a collection.
  - **What it does**: Enforces structure on documents before saving.
  - **Where it is used in SwiftParcel**: `customerSchema`, `hubSchema`, `parcelSchema`.
  - **Why we use it**: Guarantees data consistency across the application.
  - **Simple real-world example**: An architectural blueprint specifying room sizes before building a house.

- **Concept**: Model
  - **What it is**: A compiled class created from a Mongoose Schema (`mongoose.model('Parcel', parcelSchema)`).
  - **What it does**: Provides methods like `.create()`, `.find()`, `.findById()`, `.findByIdAndUpdate()`.
  - **Where it is used in SwiftParcel**: `Customer`, `Hub`, `Parcel` exports in `models/*.js`.
  - **Why we use it**: It is our code interface to query and modify MongoDB collections.
  - **Simple real-world example**: The blueprint is the Schema; the construction crew using it to build houses is the Model.

- **Concept**: ObjectId
  - **What it is**: MongoDB's unique 12-byte (24-hex-character) primary key (`_id`).
  - **What it does**: Uniquely identifies every document across collections.
  - **Where it is used in SwiftParcel**: `_id`, `customerId`, and `originHubId`.
  - **Why we use it**: Guaranteed unique without needing a central counter.
  - **Simple real-world example**: A unique Aadhaar or passport number assigned to each record.

- **Concept**: References
  - **What it is**: Storing another document's `ObjectId` with `ref: 'ModelName'` to link documents.
  - **What it does**: Connects each `Parcel` to its `Customer` (`customerId`) and `Hub` (`originHubId`).
  - **Where it is used in SwiftParcel**: `Parcel.js`.
  - **Why we use it**: Avoids copying full hub/customer details into every parcel document.
  - **Simple real-world example**: Writing a student's Roll Number on an exam sheet instead of rewriting their full home address every time.

- **Concept**: populate()
  - **What it is**: A Mongoose query method that replaces a referenced `ObjectId` with fields from the linked document.
  - **What it does**: `.populate('originHubId', 'name city')` fetches only the hub's `name` and `city`.
  - **Where it is used in SwiftParcel**: `GET /api/v1/parcels/my` in `parcelRoutes.js`.
  - **Why we use it**: Gives the frontend readable hub info in one call without leaking unnecessary fields.
  - **Simple real-world example**: Looking up a Roll Number in the student register to print the student's Name and City next to it.

- **Concept**: required, unique, enum, min/max, match, select: false, lowercase, timestamps
  - **What they are**: Built-in Mongoose schema rules and options.
  - **What they do**:
    - `required`: Rejects missing fields.
    - `unique`: Creates a unique MongoDB index (e.g., `email`, `trackingId`).
    - `enum`: Allows only listed values (`standard`/`express`, status list, roles).
    - `min/max`: Constrains numbers (`weightKg` between `0.1` and `30`, `charge >= 0`).
    - `match`: Regex validation (`pincode` must match `/^\d{6}$/`).
    - `select: false`: Excludes `password` from normal queries unless `.select('+password')` is used.
    - `lowercase`: Automatically converts `email` to lowercase.
    - `{ timestamps: true }`: Automatically adds `createdAt` and `updatedAt` fields.
  - **Where it is used in SwiftParcel**: `Customer.js`, `Hub.js`, `Parcel.js`.
  - **Why we use it**: Enforces business integrity and security at the database layer.
  - **Simple real-world example**: Form rules like "Pin code must be 6 digits" and "Weight max 30 kg" printed right on a courier slip.

- **Concept**: Compound index
  - **What it is**: A database index built on two or more fields together (`{ customerId: 1, createdAt: -1 }`).
  - **What it does**: Speeds up finding a customer's parcels sorted newest-first.
  - **Where it is used in SwiftParcel**: `Parcel.js`.
  - **Why we use it**: Avoids scanning every parcel in the entire database for `GET /api/v1/parcels/my`.
  - **Simple real-world example**: A library catalog sorted first by Author, then by newest Publication Year.

- **Concept**: ValidationError, CastError, Duplicate key error (11000)
  - **What they are**: Specific Mongoose/MongoDB error types caught in `errorHandler.js`.
  - **What they do**:
    - `ValidationError` -> HTTP `400` with validation messages (e.g., weight > 30).
    - `CastError` -> HTTP `400` when an `:id` is not a valid MongoDB `ObjectId`.
    - `11000` -> HTTP `409` Conflict when inserting a duplicate `email` or `trackingId`.
  - **Where it is used in SwiftParcel**: `backend/middleware/errorHandler.js`.
  - **Why we use it**: Gives clients accurate HTTP status codes and readable error messages.
  - **Simple real-world example**: Saying "Email already registered" instead of showing a cryptic database crash dump.

- **Concept**: .env
  - **What it is**: A hidden configuration file holding environment-specific secrets (not committed to Git).
  - **What it does**: Stores `MONGO_URI`, `JWT_SECRET`, and `PORT`, loaded via `dotenv`.
  - **Where it is used in SwiftParcel**: `backend/.env` (template in `.env.example`), `frontend/.env.example`.
  - **Why we use it**: Keeps passwords, secrets, and DB URLs out of source code and GitHub.
  - **Simple real-world example**: Keeping your house keys in your pocket rather than taping them to the front door.

---

### SCALABLE SYSTEMS CONCEPTS

- **Concept**: node-cache
  - **What it is**: An in-memory key-value cache library for Node.js.
  - **What it does**: Stores frequently read data (`hubs:all`) in RAM so we skip repeated MongoDB queries.
  - **Where it is used in SwiftParcel**: `backend/routes/hubRoutes.js`.
  - **Why we use it**: RAM reads are much faster than database disk/network round-trips.
  - **Simple real-world example**: Keeping your most-used pen on your desk instead of walking to the stationery cupboard every time.

- **Concept**: Cache HIT & Cache MISS
  - **What they are**: Whether requested data was found in the cache (`HIT`) or had to be fetched from MongoDB (`MISS`).
  - **What it does**: Sets `X-Cache: HIT` or `X-Cache: MISS` response headers on `GET /api/v1/hubs`.
  - **Where it is used in SwiftParcel**: `hubRoutes.js`.
  - **Why we use it**: Lets us measure and verify that caching is working.
  - **Simple real-world example**: Checking your fridge for milk (`HIT`) vs driving to the store to buy it (`MISS`).

- **Concept**: TTL (Time To Live)
  - **What it is**: Expiry duration (60 seconds) for a cached entry.
  - **What it does**: Automatically removes `hubs:all` after 60 seconds so stale data doesn't live forever.
  - **Where it is used in SwiftParcel**: `new NodeCache({ stdTTL: 60 })` in `hubRoutes.js`.
  - **Why we use it**: Balances speed with data freshness.
  - **Simple real-world example**: Milk having a "Best Before" date so old milk is automatically replaced.

- **Concept**: Cache invalidation
  - **What it is**: Explicitly deleting cached data when the underlying database record changes.
  - **What it does**: Calls `hubCache.del('hubs:all')` whenever an agent updates a hub via `PATCH /api/v1/hubs/:id`.
  - **Why we use it**: Guarantees the very next `GET /api/v1/hubs` gets fresh data (`MISS`) instead of outdated hub status.
  - **Simple real-world example**: Wiping the daily specials chalkboard clean the moment a dish sells out.

- **Concept**: EventEmitter, Events, Event listeners
  - **What they are**: Node.js's publish-subscribe (`events`) mechanism.
  - **What they do**: `parcelEvents.emit('parcel-booked', data)` publishes an event; `notificationListener.js` listens with `.on('parcel-booked', ...)` and reacts.
  - **Where it is used in SwiftParcel**: `events/parcelEvents.js`, `listeners/notificationListener.js`, `parcelRoutes.js`.
  - **Why we use it**: Decouples parcel booking from SMS notification logic.
  - **Simple real-world example**: A radio station broadcasting (`emit`) and radios tuned to that channel (`on`) playing the music.

- **Concept**: Asynchronous processing & Non-blocking response & setTimeout
  - **What they are**: Running slow tasks in the background after immediately returning the HTTP response.
  - **What it does**: `POST /api/v1/parcels` sends `201` right away while `setTimeout(..., 2000)` finishes the SMS log 2 seconds later.
  - **Where it is used in SwiftParcel**: `parcelRoutes.js` + `notificationListener.js`.
  - **Why we use it**: Users get an instant confirmation instead of waiting 2+ seconds for slow SMS/email services.
  - **Simple real-world example**: Getting your food order receipt immediately at the counter while the kitchen cooks your meal in the background.

- **Concept**: Stateless services, Load balancer, Shared cache, Message broker
  - **What they are**: Tools and architecture for running multiple backend copies simultaneously.
  - **What they do**:
    - **Load balancer**: Distributes incoming traffic across multiple backend instances.
    - **Stateless service**: Keeps no critical state in local RAM so any server instance can handle any request.
    - **Shared cache (e.g., Redis)**: External cache shared by all server instances so cache invalidation applies everywhere.
    - **Message broker (e.g., RabbitMQ / Kafka / Redis Pub-Sub)**: External event queue so events emitted on Instance 1 can be processed reliably across instances.
  - **Where it is used in SwiftParcel**: Scaling analysis in Task 5 / `README.md`.
  - **Why we use it**: Prevents inconsistent caches and lost events when scaling beyond 1 Node.js process.
  - **Simple real-world example**: Three bank tellers sharing one central computer database instead of each teller keeping private sticky notes on their own desk.

---

## 8. Complete End-to-End Application Flows

1. **Login Flow**: User submits email & password -> `POST /api/v1/auth/login` -> Express finds user -> `bcrypt.compare` verifies password -> `jwt.sign` creates 1-hour token `{ id, role }` -> Frontend saves `{ customer, token, role }` in `AuthContext` & `localStorage` -> redirects to `/agent` or `/my-parcels`.
2. **Parcel Booking Flow**: Customer opens `/book` -> `useEffect` loads hubs -> user fills origin hub, destination, weight, service type -> live `estimate` updates during render -> submit sends `POST /api/v1/parcels` with `Bearer` token -> `authGuard` -> `authorize('customer')` -> `validateParcel` -> Express checks hub exists & `isOperational`, computes `charge`, generates `trackingId`, saves to MongoDB -> emits `parcel-booked` -> returns `201` with `trackingId`.
3. **Parcel Tracking Flow**: Customer opens `/my-parcels` -> `useEffect` calls `GET /api/v1/parcels/my` -> Express filters `{ customerId: req.user.id }`, sorts newest first, `.populate('originHubId', 'name city')` -> React renders `ParcelCard` list; status dropdown filters array in memory with `.filter()`.
4. **Parcel Cancellation Flow**: Customer clicks `Cancel` on a `booked` `ParcelCard` -> `onCancel(trackingId)` triggers `PATCH /api/v1/parcels/:id/cancel` -> Express verifies owner (`403` if not) and status `booked` (`400` if not) -> sets `cancelled` -> React updates only that parcel in state.
5. **Agent Status Update Flow**: Agent logs in -> navigates to `/agent` -> Suspense loads lazy `AgentPanel` chunk -> submits `PATCH /api/v1/parcels/:id/status` -> `authorize('agent')` -> `FLOW` checks `nextIndex === currentIndex + 1` -> saves and returns `200`.
6. **Cache HIT/MISS Flow**: First `GET /api/v1/hubs` misses `hubs:all`, queries MongoDB, caches for 60s, returns `X-Cache: MISS`. Second `GET` within 60s returns `X-Cache: HIT`. Agent `PATCH /api/v1/hubs/:id` calls `cache.del('hubs:all')`; next `GET` is `MISS` with fresh data.
7. **Background Notification Flow**: `POST /api/v1/parcels` emits `parcel-booked` -> `[NOTIFY] start` logs -> `201` response is sent and `requestLogger` logs `[POST] /api/v1/parcels [201] [...]` -> 2 seconds later `[NOTIFY] done` logs in console.
8. **Lazy Loading Flow**: Initial page load downloads only the main bundle (`index-*.js`). Only when navigating to `/agent` does React fetch the separate `AgentPanel-*.js` chunk while `<Suspense>` shows `"Loading agent tools..."`.

---

## 9. IMPORTANT DIFFERENCES FOR VIVA

| Topic | Left Concept | Right Concept |
|---|---|---|
| **Authentication vs Authorization** | Verifies *who* the user is (`authGuard`, returns `401`). | Verifies *what role/owner* is allowed (`authorize`, returns `403`). |
| **GET vs POST vs PATCH** | `GET` reads data; `POST` creates new data; `PATCH` updates part of existing data. | Used for reading hubs/parcels (`GET`), creating parcels (`POST`), updating status/cancelling (`PATCH`). |
| **Props vs State** | Props are read-only inputs passed *into* a component from its parent. | State (`useState`) is mutable data managed *inside* the component. |
| **useState vs useEffect** | `useState` stores data that triggers re-renders when changed. | `useEffect` runs side effects (like `fetch`) after render. |
| **fetch vs Axios** | `fetch` is built into browsers (`res.json()`, manual `!res.ok` check). | Axios is an external npm library (auto-parses JSON, throws on 4xx/5xx). |
| **Frontend vs Backend** | Runs in the user's browser (React UI, routing, state). | Runs on Node.js server (security, business rules, DB access). |
| **MongoDB vs Mongoose** | MongoDB is the actual NoSQL database storing documents. | Mongoose is the Node.js ODM library adding schemas, validation, and models. |
| **JWT vs bcrypt** | JWT signs/verifies session tokens with expiry (`1h`) for API requests. | `bcrypt` hashes passwords one-way before saving in MongoDB. |
| **Cache HIT vs MISS** | `HIT`: data found in `node-cache` RAM (fast, no DB query). | `MISS`: data not in cache, fetched from MongoDB and stored in cache. |
| **Synchronous vs Asynchronous** | Blocks execution until a task finishes before moving on. | Starts a task (like 2s SMS `setTimeout`) and sends HTTP `201` immediately. |
| **Normal vs Lazy loading** | Downloads all pages upfront in one large bundle. | Splits `AgentPanel` into a separate chunk downloaded only when `/agent` opens. |
| **Monolithic vs Stateless service** | Keeps state (cache, events) inside one server's memory. | Keeps state in external shared systems (Redis, message broker) behind a load balancer. |

---

## 10. 38 Likely Viva Questions & Short Answers

1. **What does SwiftParcel do?**
   It is a courier booking and parcel tracking system where customers book/cancel parcels and agents update parcel delivery statuses.
2. **Why did you use React Context instead of Redux?**
   The app only shares lightweight authentication state (`customer`, `token`, `role`), so Context API is simpler and avoids unnecessary boilerplate.
3. **Why does `ParcelCard` accept 7 props and not call `fetch` directly?**
   To keep `ParcelCard` a pure reusable presentational component; parent `MyParcelsPage` handles API calls via the `onCancel` callback prop.
4. **How does the status badge change colour in `ParcelCard`?**
   Using a `STATUS_COLORS` lookup object mapping each status (`booked` -> `blue`, `in-transit` -> `orange`, etc.) to its badge colour.
5. **Why shouldn't we use `<a href="/book">` instead of `<Link to="/book">`?**
   `<a href>` triggers a full browser reload and wipes React state/Context, whereas `<Link>` swaps components smoothly inside the SPA.
6. **How does `ProtectedRoute` work for `/agent`?**
   If there is no `token`, it redirects to `/`. If `requiredRole="agent"` does not match `role`, it redirects to `/my-parcels`.
7. **Why is the estimated charge in `BookParcelPage` not stored in `useState`?**
   Because it is derived directly from `weightKg` and `serviceType` during render, avoiding duplicate state that could go out of sync.
8. **Why do we calculate the final parcel charge again on the backend?**
   Because frontend values can be tampered with in DevTools or Postman; the server must always ignore client-sent `charge` and compute the trusted price.
9. **What happens if `GET /api/v1/parcels/my` returns HTTP `401`?**
   `MyParcelsPage` calls `logout()` to clear the expired/invalid token and redirects the user to `/`.
10. **Why do we use `finally` in `fetchMyParcels`?**
    To guarantee `setLoading(false)` always executes whether the API succeeds or fails.
11. **Does changing the status filter dropdown call the backend again?**
    No, it filters the already-fetched `parcels` array in React memory using `.filter()`.
12. **How does cancellation update the UI without refetching all parcels?**
    Using `.map()` on the `parcels` state array to replace the cancelled parcel's status from the `PATCH` response.
13. **What is `React.lazy` and `Suspense` doing for `AgentPanel`?**
    `React.lazy` splits `AgentPanel` into a separate JS chunk downloaded only when `/agent` is opened; `Suspense` shows `"Loading agent tools..."` while it loads.
14. **How do you prove lazy loading worked?**
    `vite build` shows a separate `AgentPanel-*.js` chunk and a smaller main bundle, and Chrome DevTools Network tab (Slow 3G) shows that chunk downloading only upon visiting `/agent`.
15. **Why does `POST /api/v1/auth/register` ignore `role` sent in the request body?**
   To prevent privilege escalation where an attacker could send `"role": "agent"` to register themselves as an agent.
16. **How are agent accounts created if registration forces `customer`?**
   Directly in MongoDB using `seed/seedAgent.js`, which hashes the password with `bcrypt` and sets `role: 'agent'`.
17. **Why is `password` marked `select: false` in `CustomerSchema`?**
   So normal Mongoose queries never accidentally return the password hash; only login explicitly requests `.select('+password')`.
18. **What is inside our JWT payload and how long is it valid?**
   `{ id, role }`, signed with `JWT_SECRET` from `.env`, with `expiresIn: '1h'`.
19. **What is the difference between `authGuard` and `authorize`?**
   `authGuard` verifies the JWT (`401` if invalid/missing); `authorize(...roles)` checks the user's role (`403` if not allowed).
20. **Why is `validateParcel` run before any database call?**
   To reject invalid `destinationCity`, `weightKg`, or `serviceType` immediately with `400`, saving unnecessary MongoDB queries.
21. **Why must `errorHandler` be registered last in `server.js`?**
   Express only routes errors passed via `next(err)` to 4-parameter error middleware registered after the routes and 404 handler.
22. **How do you measure request time in `requestLogger`?**
   Recording the start time with `process.hrtime.bigint()` and logging inside `res.on('finish')` once the response finishes sending.
23. **Which Richardson Maturity Model level does our API reach?**
   Level 2, because it uses distinct resource URIs (`/api/v1/parcels`, `/api/v1/hubs`), standard HTTP verbs (`GET`, `POST`, `PATCH`), and proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).
24. **Why does `HubSchema` use `/^\d{6}$/` for `pincode`?**
   To enforce a 6-digit Indian postal code format at the database schema level.
25. **What happens if a customer tries to book a parcel from a non-operational hub?**
   The server checks `hub.isOperational` and returns HTTP `400` because parcels cannot be dispatched from an inactive hub.
26. **What is the purpose of `{ customerId: 1, createdAt: -1 }` compound index on `Parcel`?**
   It optimizes `GET /api/v1/parcels/my`, which filters by `customerId` and sorts newest first (`createdAt: -1`).
27. **What does `.populate('originHubId', 'name city')` do?**
   It joins the referenced `Hub` document and includes only its `name` and `city` fields in the response.
28. **How does `PATCH /api/v1/parcels/:id/status` enforce valid status transitions?**
   Using `FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']` and allowing only `FLOW.indexOf(newStatus) === FLOW.indexOf(currentStatus) + 1` (while blocking `cancelled`).
29. **What HTTP status codes do `ValidationError`, `CastError`, and `11000` map to?**
   `ValidationError` -> `400`, `CastError` -> `400`, duplicate key `11000` -> `409 Conflict`.
30. **Why do we use `.env` and `.env.example`?**
   `.env` holds real secrets (`MONGO_URI`, `JWT_SECRET`) locally and is gitignored; `.env.example` shows teammates/examiners what variables are needed without exposing secrets.
31. **What cache key and TTL does `GET /api/v1/hubs` use?**
   Key `hubs:all` with a TTL of `60` seconds in `node-cache`.
32. **What do `X-Cache: MISS` and `X-Cache: HIT` mean?**
   `MISS` means hubs were read from MongoDB and saved to cache; `HIT` means hubs were served directly from `node-cache` in memory.
33. **When is `hubs:all` invalidated and why?**
   On `PATCH /api/v1/hubs/:id`, `cache.del('hubs:all')` runs so the next `GET /api/v1/hubs` fetches fresh updated hub data instead of stale cached data.
34. **Why do we export a single shared instance from `events/parcelEvents.js`?**
   Because emitters and listeners only communicate if they attach to the exact same `EventEmitter` object instance.
35. **How do we prove the `POST /api/v1/parcels` response does not wait for the 2-second SMS notification?**
   The console prints `[POST] /api/v1/parcels [201] [~ms]` right after `[NOTIFY] start`, and `[NOTIFY] done` appears 2 seconds later.
36. **Why are errors inside `notificationListener` caught with `try/catch`?**
   An uncaught error inside an async timer or EventEmitter listener can crash the entire Node.js process; catching it keeps the server running.
37. **Why do `node-cache` and in-process `EventEmitter` fail with 3 backend instances behind a load balancer?**
   Each instance has its own isolated RAM, so invalidating cache on Instance 1 leaves stale cache on Instances 2 and 3, and events emitted on Instance 1 are invisible to listeners on Instance 2.
38. **What should replace `node-cache` and `EventEmitter` in multi-instance production?**
   A shared external cache like **Redis** for caching, and a **message broker** like **RabbitMQ**, **Apache Kafka**, or **Redis Pub/Sub** for cross-instance events.

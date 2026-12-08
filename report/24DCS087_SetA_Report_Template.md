# ITUE301 External Practical Examination — Set A Report

**Course:** ITUE301 – Advanced Web Development Frameworks  
**System:** SwiftParcel Courier Booking & Tracking System  
**Roll Number:** 24DCS087  
**Batch:** A  
**GitHub Repository:** `https://github.com/soham274/itue301-exam-24DCS087--A`  
**Target PDF Filename:** `24DCS087_SetA_Report.pdf`

---

## Verification Evidence & Screenshot Checklist

Capture the following 8 live screenshots while running the backend, frontend, Postman/Thunder Client, and MongoDB Compass, insert them below, and export this document to `report/24DCS087_SetA_Report.pdf`.

---

### Screenshot 1 — MyParcelsPage (ParcelCards, Status Badges & Status Filter)
> **How to capture:** Start backend and frontend, log in as a customer, book at least 2 parcels (e.g. one `standard` and one `express`), cancel one if desired, open `/my-parcels`, and take a screenshot showing the `ParcelCard` grid, status badge colours, `EXPRESS` tag, `Cancel` button on `booked` parcels, and the status filter dropdown.

`[INSERT SCREENSHOT 1 HERE: MyParcelsPage showing ParcelCards, status badges, and status filter]`

---

### Screenshot 2 — Postman `POST /api/v1/parcels` Returning `201 Created`
> **How to capture:** In Postman/Thunder Client, send `POST http://localhost:5000/api/v1/parcels` with `Authorization: Bearer <customer_jwt>` and JSON `{ "originHubId": "<operational_hub_id>", "destinationCity": "Mumbai", "weightKg": 3, "serviceType": "express" }`. Capture status `201 Created` and response JSON with generated `trackingId` and server-computed `charge`.

`[INSERT SCREENSHOT 2 HERE: Postman POST /api/v1/parcels returning 201]`

---

### Screenshot 3 — Postman Real `400` or `409` Validation Error
> **How to capture:** Send `POST http://localhost:5000/api/v1/parcels` with `"weightKg": 45` (exceeds max 30 kg -> Mongoose `ValidationError` returning `400`: `"Weight cannot exceed 30 kg"`), OR send duplicate email to `POST /api/v1/auth/register` (`409`). Capture status `400`/`409` and structured JSON error `{ "success": false, "message": "..." }`.

`[INSERT SCREENSHOT 3 HERE: Postman showing real 400 ValidationError or 409 Duplicate Key error]`

---

### Screenshot 4 — Build Output Showing Separate `AgentPanel` Chunk
> **How to capture:** Run `npm run build` inside `frontend/`. Capture the terminal output showing `dist/assets/AgentPanel-CpN59fi_.js` (`1.91 kB`) alongside `dist/assets/index-BIGR33eO.js` (`175.75 kB`).

**Observed Build Output (captured on 2026-12-08):**
```text
vite v5.4.21 building for production...
transforming...
✓ 43 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                       0.43 kB │ gzip:  0.29 kB
dist/assets/index-By_Qtaw1.css        3.59 kB │ gzip:  1.10 kB
dist/assets/AgentPanel-CpN59fi_.js    1.91 kB │ gzip:  0.93 kB
dist/assets/index-BIGR33eO.js       175.75 kB │ gzip: 56.91 kB
✓ built in 453ms
```

`[INSERT SCREENSHOT 4 HERE: Terminal screenshot of vite build output]`

---

### Screenshot 5 — DevTools Network Tab (Slow 3G) Showing Lazy Chunk Loading
> **How to capture:** Run `npm run preview` (or `npm run dev`) in `frontend/`, open Chrome DevTools -> **Network** -> set throttling to **Slow 3G** and filter by `JS`, log in as the seeded agent (`agent@swiftparcel.local`), clear Network log, then click **Agent Panel** (`/agent`). Capture the `"Loading agent tools..."` fallback and the `AgentPanel` JS chunk downloading only when `/agent` is opened.

`[INSERT SCREENSHOT 5 HERE: Chrome DevTools Network tab under Slow 3G showing lazy AgentPanel chunk]`

---

### Screenshot 6 — Postman Headers Showing `X-Cache: MISS` and `X-Cache: HIT`
> **How to capture:** Send `GET http://localhost:5000/api/v1/hubs` in Postman. Open the **Headers** tab of the response to capture `X-Cache: MISS` on the first call, then click **Send** again within 60 seconds to capture `X-Cache: HIT`.

`[INSERT SCREENSHOT 6 HERE: Postman response headers showing X-Cache MISS and X-Cache HIT]`

---

### Screenshot 7 — Console Showing `POST` Completion Before `[NOTIFY] done`
> **How to capture:** Book a parcel via `POST /api/v1/parcels` and capture the backend terminal showing `[NOTIFY] start`, immediately followed by `[POST] /api/v1/parcels [201] [...]`, and `[NOTIFY] done` appearing ~2 seconds later.

**Observed Server Console Output (captured on 2026-12-08):**
```text
[NOTIFY] start [2026-12-08T08:18:17.848Z] trackingId=SP1796717897845290 destination=Mumbai email=soham.1796717897408@example.com
[POST] /api/v1/parcels [201] [6 ms]
...
[NOTIFY] done [2026-12-08T08:18:19.854Z] SMS sent for SP1796717897845290 to soham.1796717897408@example.com
```

`[INSERT SCREENSHOT 7 HERE: Backend console screenshot showing POST 201 before [NOTIFY] done]`

---

### Screenshot 8 — MongoDB Showing Saved `Parcel` Document
> **How to capture:** Open **MongoDB Compass**, connect to `mongodb://127.0.0.1:27017`, open database `swiftparcel` -> collection `parcels`, and capture a screenshot showing a saved `Parcel` document with `trackingId`, `customerId`, `originHubId`, `destinationCity`, `weightKg`, `serviceType`, `charge`, `status`, `createdAt`, and `updatedAt`.

`[INSERT SCREENSHOT 8 HERE: MongoDB Compass showing saved Parcel document]`

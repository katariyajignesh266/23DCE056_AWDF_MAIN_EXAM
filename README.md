<div align="center">

# 🩺 MediSlot

### Clinic appointments, made simple.

**Discover clinicians · Book in-person or video visits · Track every appointment**

<p>
  <img src="https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22 or later" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB and Mongoose" />
</p>

<p>
  <a href="#getting-started"><img src="https://img.shields.io/badge/Quick%20Start-Get%20Running-0F766E?style=for-the-badge" alt="Quick start" /></a>
  <a href="https://dfms.charusat.ac.in/itue301/ue/SetB/"><img src="https://img.shields.io/badge/ITUE301-Set%20B-2563EB?style=for-the-badge" alt="ITUE301 Set B" /></a>
</p>

</div>

<br />

## `> about_medislot.js`

```js
const medislot = {
  purpose: "Clinic appointment booking and visit management",
  users: ["patients", "doctors"],
  visits: ["in-person", "video"],
  patientTools: ["find a clinician", "book a visit", "track or cancel appointments"],
  doctorTools: ["manage availability", "advance appointment status"],
  stack: ["React", "Express", "MongoDB", "Mongoose"],
  coursework: "ITUE301 · Set B"
};
```

MediSlot is a full-stack clinic booking app. Patients can register, browse the clinician directory, reserve a time, and follow a visit from booking through completion. Doctors have a protected panel for availability and visit updates.

## `> preview`

<p align="center">
  <img src="report/evidence/my-appointments.png" alt="MediSlot patient appointments page showing visit filters, appointment cards, visit status, and booking action" width="100%" />
</p>

<p align="center"><em>Patient portal · Appointment filters, visit status, and booking details</em></p>

## `> features`

| Patient portal | Doctor panel | Booking system |
| --- | --- | --- |
| Patient registration and sign-in | Protected doctor sign-in | Clinician directory and availability |
| Book in-person or video visits | Change clinician availability | Eight half-hour slots, 09:00–12:30 |
| View and filter appointment history | Advance visit status | Duplicate slot protection |
| Cancel a booked appointment | Status workflow controls | Server-calculated visit fees |

- Video consultations are charged at **80%** of the clinician’s standard fee.
- Each booking receives a unique appointment number.
- Cancelled bookings release the slot for a new appointment.
- The clinician directory uses a 60-second in-memory cache that is cleared when availability changes.
- Booking events trigger a reminder message in the API server console.

## `> tech_stack`

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,nodejs,express,mongodb,git,github&theme=dark&perline=7" alt="React, Vite, Node.js, Express, MongoDB, Git, and GitHub" />
</p>

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 6 |
| Backend | Node.js 22.12+, Express 5 |
| Data | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens, bcrypt |

## `> architecture`

```text
┌──────────────────────────────┐       /api/v1       ┌──────────────────────────────┐
│       React + Vite           │ ──────────────────▶ │       Express API             │
│  Patient and doctor portals  │ ◀────────────────── │  Auth · Doctors · Visits      │
└──────────────────────────────┘                     └──────────────┬───────────────┘
                                                                     │
                                                          ┌──────────▼───────────┐
                                                          │      MongoDB         │
                                                          │ Users · Doctors ·    │
                                                          │ Appointments         │
                                                          └──────────────────────┘
```

The frontend lives in `frontend/`; the API lives in `backend/`. The root `.env` configures both development servers. Vite proxies `/api` requests to the backend.

## `> getting_started`

### Requirements

- Node.js **22.12.0 or later** and npm
- MongoDB running locally or a reachable MongoDB connection URI

### 1 · Configure environment variables

At the repository root, create a private `.env` from the example:

```powershell
Copy-Item .env.example .env
```

Set the values in `.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
VITE_API_URL=/api/v1
DOCTOR_EMAIL=doctor@medislot.example
DOCTOR_PASSWORD=choose-a-private-demo-password
```

Keep `.env` private. Choose a long, random JWT secret and a private doctor password; never publish real secrets or use sample values in a public deployment.

### 2 · Install dependencies

Run these commands in separate terminals from the repository root:

```powershell
cd backend
npm install
```

```powershell
cd frontend
npm install
```

### 3 · Seed sample clinicians and the doctor login

From `backend/`, run:

```powershell
npm run seed
```

This adds the sample clinician directory and creates the doctor account from `DOCTOR_EMAIL` and `DOCTOR_PASSWORD`. The sample directory contains Dr. Asha Mehta (General medicine, ₹500), Dr. Kavya Shah (Dermatology, ₹751), and Dr. Neel Patel (Cardiology, unavailable). Existing directory records are preserved.

### 4 · Start the API and web app

In the backend terminal:

```powershell
npm start
```

In the frontend terminal:

```powershell
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>. The API listens on port `5000` by default. If `PORT` changes, restart the Vite dev server so its proxy picks up the new value.

## `> use_the_app`

### Patient flow

1. Create an account from the sign-in page. Public registration creates a patient account.
2. Sign in and select **Book a visit**.
3. Choose an available clinician, date, slot, and visit type; then confirm.
4. Open **My appointments** to filter and review visits or cancel a still-booked appointment.

The API validates dates as UTC calendar days and accepts today or a future date. It calculates the fee and rejects unavailable clinicians, invalid slots, and occupied appointments.

### Doctor flow

Sign in with `DOCTOR_EMAIL` and `DOCTOR_PASSWORD` after seeding. The doctor panel allows a doctor to update clinician availability and advance visits through:

```text
booked → checked-in → in-consultation → completed
```

Patients may cancel only their own visits while they are `booked`.

## `> api_reference`

All routes use the `/api/v1` prefix. Protected endpoints require `Authorization: Bearer <token>`. Login tokens expire after one hour.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a patient |
| `POST` | `/auth/login` | Public | Sign in and receive a token |
| `GET` | `/doctors` | Public | List clinicians and availability |
| `PATCH` | `/doctors/:id` | Doctor | Update a clinician’s availability |
| `POST` | `/appointments` | Patient | Book an appointment |
| `GET` | `/appointments/my` | Patient | List the signed-in patient’s appointments |
| `PATCH` | `/appointments/:id/cancel` | Patient (owner only) | Cancel an eligible appointment |
| `PATCH` | `/appointments/:id/status` | Doctor | Advance an appointment’s status |

Example booking request:

```json
{
  "doctorId": "<clinician MongoDB id>",
  "date": "YYYY-MM-DD",
  "timeSlot": "09:00",
  "visitType": "in-person"
}
```

`visitType` accepts `in-person` or `video` and defaults to `in-person`. Valid slots are `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, and `12:30`.

## `> project_structure`

```text
.
├── backend/
│   ├── middleware/       # Authentication, validation, logging, error handling
│   ├── models/           # User, doctor, and appointment schemas
│   ├── routes/           # Auth, doctor, and appointment API routes
│   ├── listeners/        # Appointment reminder listener
│   ├── test/             # Backend behavior tests
│   ├── app.js             # Express app configuration
│   ├── server.js          # MongoDB connection and API startup
│   └── seed.js            # Sample doctors and doctor login
├── frontend/
│   └── src/
│       ├── components/   # Navigation, route guards, appointment cards
│       ├── context/      # Auth context and API client
│       └── pages/        # Login, booking, patient, and doctor pages
├── report/evidence/       # Screenshots and project evidence
├── .env.example
└── README.md
```

## `> scripts`

| Directory | Command | Description |
| --- | --- | --- |
| `backend/` | `npm start` | Start the API server |
| `backend/` | `npm run seed` | Seed sample clinicians and doctor account |
| `backend/` | `npm test` | Run backend tests |
| `frontend/` | `npm run dev` | Start the Vite development server |
| `frontend/` | `npm run build` | Build the frontend for production |
| `frontend/` | `npm run preview` | Preview the production frontend build |

## `> configuration`

| Variable | Required for | Description |
| --- | --- | --- |
| `MONGO_URI` | API and seeding | MongoDB connection string |
| `JWT_SECRET` | API | Secret used to sign login tokens |
| `PORT` | API and Vite proxy | API port; defaults to `5000` in Vite config |
| `VITE_API_URL` | Frontend | API base path; defaults to `/api/v1` |
| `DOCTOR_EMAIL` | Seeding | Email for the seeded doctor account |
| `DOCTOR_PASSWORD` | Seeding | Password for the seeded doctor account |

Only `VITE_` variables are exposed to browser code. Never place server credentials in a `VITE_` variable.

## `> troubleshooting`

- **MongoDB connection fails:** verify MongoDB is running and `MONGO_URI` points to an accessible database. The API allows five seconds to connect at startup.
- **A required setting is missing:** confirm `.env` is in the repository root and that required values are not blank.
- **Doctor sign-in fails:** check `DOCTOR_EMAIL` and `DOCTOR_PASSWORD`, then run `npm run seed` from `backend/`.
- **Frontend requests fail:** make sure the API is running on the port configured by `PORT`. Restart Vite after changing `.env`.
- **A slot is already booked:** each clinician can have one active appointment for a given date and slot. Pick another time or date.
- **A visit cannot be cancelled or advanced:** patients can cancel only their own `booked` visit; doctors can move appointments forward through the listed workflow.

## `> academic_reference`

[Official ITUE301 examination paper — Set B](https://dfms.charusat.ac.in/itue301/ue/SetB/)

## `> verified_examination_results`

| Task | Result | Verified work |
| --- | --- | --- |
| 1 · React architecture, routing and state | **PASS** | Patient/doctor routes, context, controlled booking, presentation card, role guard, filters and cancellation UI |
| 2 · API integration and lazy loading | **PASS** | Real API flows, expiry/error handling, deferred doctor panel, production-size comparison and Slow 3G request |
| 3 · Express API and authentication | **PASS** | All eight routes, one-hour JWT, bcrypt, role/owner checks, validation, request logger and structured errors |
| 4 · MongoDB and booking rules | **PASS** | Three models, dates/fees/status, unique active-slot constraint and conflict handling |
| 5 · Cache and events | **PASS** | 60-second doctor cache, response headers/invalidation, asynchronous EventEmitter reminder and scale analysis |

Verified locally: backend regression suite **18/18 passed**; real-browser frontend/API walkthrough **17/17 passed**. The backend suite included eight simultaneous bookings for one slot, which produced one `201` and seven `409` responses, and waited through the actual 60-second cache expiry. The individual UI and API evidence is in [`report/evidence/`](report/evidence/).

## `> measured_performance`

### Doctor panel code splitting

| Production build | Main JavaScript | Doctor panel chunk | gzip reported by Vite |
| --- | ---: | ---: | ---: |
| Eager-loading baseline, before `React.lazy` | 277,234 bytes (277.23 kB) | Included in main bundle | Main: 87.52 kB |
| Final lazy-loaded build | 277,165 bytes (277.17 kB) | 1,491 bytes (1.49 kB) | Main: 87.78 kB; doctor chunk: 0.71 kB |

These are the actual two local production builds. The main chunk was 69 bytes smaller after splitting; minified shared code keeps the main size similar, while the 1.49 kB doctor-only chunk is requested only upon a doctor route. Under Chrome Slow 3G throttling (400 kbps up/down, 400 ms latency), the observed login response was 477 ms and the deferred chunk request was 437 ms when the doctor route opened. See [`build-output.jpg`](report/evidence/build-output.jpg) and [`network-slow3g.jpg`](report/evidence/network-slow3g.jpg).

### Doctor-list cache

Three actual Postman GET measurements per state, after the test cache was warmed:

| Result | Response times | Average | Headers |
| --- | --- | ---: | --- |
| MISS | 43, 9, 7 ms | **19.67 ms** | `200 OK`, `X-Cache: MISS` |
| HIT | 8, 4, 4 ms | **5.33 ms** | `200 OK`, `X-Cache: HIT` |

The three-request sample averaged 14.34 ms (72.9%) faster for hits in this local run. These timings are a small local sample, not a general latency guarantee. Separate verification confirmed 60-second expiry, a MISS after doctor availability changed, and fresh data after invalidation. Postman captures: [`cache-miss.png`](report/evidence/cache-miss.png), [`cache-hit.png`](report/evidence/cache-hit.png).

### Asynchronous reminder

The actual booking request returned `201` after **12.71 ms**. The EventEmitter listener logged reminder start at `08:17:58.861 UTC` and completion at `08:18:00.873 UTC` (2.012 seconds later); the request-finished log appeared between the two. See [`reminder-log.jpg`](report/evidence/reminder-log.jpg).

## `> three_instance_scaling`

JWT authentication keeps API instances stateless; use the same signing secret and database across three instances, and do not store sessions in process memory. `node-cache` is process-local, so replace it with shared Redis and coordinated invalidation to prevent stale directory data across instances. An in-memory EventEmitter is also process-local and is not durable; a shared persistent queue (for example, a broker such as RabbitMQ) would retain and distribute reminder jobs through restarts. Keep MongoDB as the booking authority: the compound unique partial index on doctor/date/slot prevents cross-instance races while excluding cancelled appointments, and each server translates duplicate-key conflicts to `409`. A multi-document booking workflow would need a MongoDB transaction on a replica set. The HTTP application can then scale behind a load balancer without sticky sessions.

## `> richardson_maturity_model`

**Level 2.** The API exposes doctors and appointments as resources, uses HTTP verbs and returns standard status codes. It does not include hypermedia controls/links, so it does not reach Level 3.

## `> report_and_evidence`

The PDF report contains the verified result summary, measured results, genuine UI/Postman/Chrome/Compass screenshots and bilingual viva notes: [`23DCE056_SetB_Report.pdf`](report/23DCE056_SetB_Report.pdf). Replace the roll number only if submitting for a different candidate. GitHub repository currently remains at the supplied URL: <https://github.com/katariyajignesh266/23DCE056_AWDF_MAIN_EXAM>.

Screenshots document real runs. In particular, the Compass image is a saved local appointment, and the booking images are the live `201`/`409` API responses. `build-output.jpg` and `reminder-log.jpg` capture the displayed production-build output and request/reminder log.

[Official ITUE301 examination paper — Set B](https://dfms.charusat.ac.in/itue301/ue/SetB/)

<div align="center">

<sub>Built for ITUE301 · MediSlot clinic appointment system</sub>

</div>

const fs = require('node:fs');
const path = require('node:path');

const reportDir = __dirname;
const evidenceDir = path.join(reportDir, 'evidence');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const vivaSource = fs.readFileSync(path.join(reportDir, 'Viva_25_Questions.md'), 'utf8');
const questions = [...vivaSource.matchAll(/^(\d+)\. \*\*(.+?)\*\*\s*\r?\n\s+- EN: (.+?)\s*\r?\n\s+- GU: (.+?)\s*$/gm)];
if (questions.length !== 25) throw new Error(`Expected 25 bilingual viva entries, found ${questions.length}`);

function image(file, caption, className = '') {
  if (!fs.existsSync(path.join(evidenceDir, file))) throw new Error(`Missing evidence image: ${file}`);
  return `<figure class="evidence ${className}"><img src="evidence/${file}" alt="${escape(caption)}"><figcaption>${escape(caption)}</figcaption></figure>`;
}

const taskRows = [
  ['1 · React architecture', 'PASS', 'Role routes, context, form, live fee, filters and appointment card'],
  ['2 · API integration', 'PASS', 'Real requests, errors, filters, lazy route chunk and Slow 3G capture'],
  ['3 · Express and JWT', 'PASS', 'Eight endpoints, bcrypt, JWT guards, validation, logger and safe errors'],
  ['4 · MongoDB rules', 'PASS', 'Models, references, indexes, fee/date/status rules and atomic conflicts'],
  ['5 · Cache and events', 'PASS', '60-second cache, headers, invalidation, async reminder and scaling analysis'],
];

const vivaPages = Array.from({ length: 5 }, (_, page) => {
  const cards = questions.slice(page * 5, page * 5 + 5).map(([, , q, en, gu], index) => {
    const num = page * 5 + index + 1;
    return `<article class="qa"><h3>${num}. ${escape(q)}</h3><p><b>EN</b> ${escape(en)}</p><p class="gu"><b>GU</b> ${escape(gu)}</p></article>`;
  }).join('');
  return `<section class="page"><header>MEDISLOT <span>VIVA PREPARATION · ${String(page + 1).padStart(2, '0')}</span></header><h2>Viva questions ${page * 5 + 1}–${page * 5 + 5}</h2><p class="sub">Answer briefly and point to the named project code when demonstrating.</p><div class="qa-list">${cards}</div><footer>23DCE056 · ITUE301 SET B · VIVA NOTES</footer></section>`;
});

const pages = [
  `<section class="page cover"><header>ITUE301 · ADVANCED WEB DEVELOPMENT FRAMEWORKS <span>SET B · SUBMISSION</span></header><div class="hero"><div class="eyebrow">PRACTICAL EXAMINATION · SUBMISSION EVIDENCE</div><h1>MediSlot</h1><h2>Clinic Appointment Booking System</h2><p class="lead">Verification report, observed performance and viva preparation</p><div class="identity"><div><small>ROLL NUMBER</small><b>23DCE056</b></div><div><small>BATCH</small><b>C</b></div><div><small>TASKS</small><b>5 × 4 marks</b></div><div><small>VERIFIED</small><b>08 December 2026</b></div></div></div><h2>Task acceptance</h2><table><thead><tr><th>Examination task</th><th>Result</th><th>Verified evidence</th></tr></thead><tbody>${taskRows.map(r => `<tr><td>${escape(r[0])}</td><td class="pass">${escape(r[1])}</td><td>${escape(r[2])}</td></tr>`).join('')}</tbody></table><div class="note"><b>Verification summary</b><br>Backend/MongoDB regression: 18 passed · 0 failed. Real-browser/frontend/API walkthrough: 17 passed · no uncaught browser exceptions. Tests used the running local MongoDB-backed API.</div><div class="source">Official paper: <a href="https://dfms.charusat.ac.in/itue301/ue/SetB/">dfms.charusat.ac.in/itue301/ue/SetB/</a><br>Submitted repository: github.com/katariyajignesh266/23DCE056_AWDF_MAIN_EXAM</div><footer>23DCE056 · MEDISLOT · VERIFICATION REPORT</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASKS 2, 4 &amp; 5 · MEASUREMENTS</span></header><h2>Measured results and checks</h2><div class="panel"><h3>Production lazy loading</h3><table><thead><tr><th>Vite production build</th><th>Main JS</th><th>DoctorPanel JS</th><th>gzip (main / doctor)</th></tr></thead><tbody><tr><td>Eager baseline</td><td>277,234 B</td><td>In main</td><td>87.52 kB / —</td></tr><tr><td>Final lazy route</td><td>277,165 B</td><td>1,491 B</td><td>87.78 kB / 0.71 kB</td></tr></tbody></table><p>Measured main-bundle reduction: 69 B. The measurable benefit is that the extra 1.49 kB doctor chunk is deferred until the doctor route opens.</p></div><div class="panel"><h3>Doctor-list cache · three local Postman GET requests per state</h3><table><thead><tr><th>State</th><th>Response times (ms)</th><th>Average</th><th>Header</th></tr></thead><tbody><tr><td>MISS</td><td>43 · 9 · 7</td><td>19.67 ms</td><td>X-Cache: MISS</td></tr><tr><td>HIT</td><td>8 · 4 · 4</td><td>5.33 ms</td><td>X-Cache: HIT</td></tr></tbody></table><p>These three-request averages differ by 72.9% in this local sample. The 60-second expiry, availability-update invalidation and fresh read after invalidation also passed.</p></div><div class="panel"><h3>Reminder and concurrency</h3><p>Booking returned <b>201 in 12.71 ms</b>. Reminder start: 08:17:58.861 UTC; completion: 08:18:00.873 UTC (2.012 s later). The booking response log precedes reminder completion.</p><p>Eight concurrent attempts for one active slot produced <b>one 201 and seven 409</b> using the MongoDB unique partial index.</p></div><div class="note"><b>Slow 3G evidence:</b> Chrome throttled to 400 kbps up/down with 400 ms latency; login response 477 ms and deferred DoctorPanel chunk 437 ms. Values reflect this local run, not a general latency guarantee.</div><footer>23DCE056 · VERIFIED METRICS · LOCAL TEST RUN</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASK 3 · API EVIDENCE</span></header><h2>Real appointment API responses</h2><p class="sub">Postman captured the live local Express API. Duplicate active slot attempts are rejected by MongoDB and translated to HTTP 409.</p>${image('booking-201.png', 'Postman: appointment created successfully with HTTP 201 and server-calculated fee', 'wide')}${image('booking-409.png', 'Postman: duplicate active appointment returns HTTP 409 Conflict', 'wide')}<footer>23DCE056 · POST /api/v1/appointments · 201 / 409</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASK 1 · FRONTEND EVIDENCE</span></header><h2>Patient appointments</h2><p class="sub">Real responsive dashboard, both combined filters, appointment cards and color-coded status badges.</p>${image('my-appointments.png', 'My appointments: visible status badges, status filter and visit-type filter', 'hero-shot')}<div class="note">The browser walkthrough also verified owner cancellation without a full list refetch, loading and retry behavior, login expiry/logout, patient/doctor route restrictions and mobile layout at 375 px.</div><footer>23DCE056 · PATIENT DASHBOARD · REAL CHROMIUM CAPTURE</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASK 2 · BUNDLE &amp; NETWORK EVIDENCE</span></header><h2>Deferred DoctorPanel chunk</h2><p class="sub">Production build separates the doctor-only code. The browser waits until the doctor route opens to request that chunk.</p>${image('build-output.jpg', 'Actual Vite production build output showing a distinct DoctorPanel JavaScript chunk', 'build-shot')}${image('network-slow3g.jpg', 'Chrome DevTools Network capture under Slow 3G as the doctor route requests its lazy chunk', 'network-shot')}<footer>23DCE056 · VITE BUILD · CHROME DEVTOOLS NETWORK</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASK 5 · CACHE &amp; EVENT EVIDENCE</span></header><h2>Cache responses and async reminder</h2><div class="pair">${image('cache-miss.png', 'Postman doctor-list request with X-Cache MISS', '')}${image('cache-hit.png', 'Postman doctor-list request with X-Cache HIT', '')}</div><p class="caption-note">Three measured MISS requests: 43, 9, 7 ms · average 19.67 ms. Three measured HIT requests: 8, 4, 4 ms · average 5.33 ms.</p>${image('reminder-log.jpg', 'Captured event log: reminder start, completed HTTP 201 request, then reminder completion', 'log-shot')}<footer>23DCE056 · NODE-CACHE · EVENTEMITTER</footer></section>`,

  `<section class="page"><header>MEDISLOT <span>TASK 4 · DATABASE EVIDENCE</span></header><h2>Appointment saved in MongoDB</h2><p class="sub">MongoDB Compass displaying the persisted appointment number, patient/doctor references, UTC date, time slot, video visit, server-calculated fee and booked status.</p>${image('compass-appointment.png', 'MongoDB Compass: real persisted Appointment document in the local medislot database', 'compass-shot')}<div class="note">The database test also verified UTC midnight normalization, all eight valid slots, cancelled-slot reuse, sorted owner-only listing and the unique active-slot index.</div><footer>23DCE056 · MONGODB COMPASS · SAVED APPOINTMENT</footer></section>`,

  ...vivaPages,
];

const css = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; color: #172d3d; font-family: "Segoe UI", Arial, sans-serif; font-size: 10pt; line-height: 1.43; }
body { background: #fff; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; padding: 14mm 14mm 16mm; page-break-after: always; background: #fff; }
.page:last-child { page-break-after: auto; }
header { height: 12mm; border-bottom: 1px solid #d9e5eb; color: #0f766e; font-size: 9pt; font-weight: 700; letter-spacing: .6px; display: flex; align-items: flex-start; justify-content: space-between; }
header span { color: #577082; font-size: 8pt; font-weight: 600; }
h1 { margin: 3mm 0 0; font-size: 42pt; letter-spacing: -1.6px; color: #0b3851; }
h2 { margin: 5mm 0 2mm; font-size: 22pt; color: #123b54; line-height: 1.18; }
h3 { margin: 0 0 2mm; color: #155a67; font-size: 12pt; }
p { margin: 2mm 0; }
.sub { color: #5b7282; margin: 0 0 4mm; }
.hero { background: #eef8f7; border-radius: 3mm; padding: 12mm 12mm 10mm; margin: 9mm 0 7mm; }
.eyebrow { color: #0f766e; font-weight: 700; font-size: 9pt; letter-spacing: 1.1px; }
.hero h2 { margin: 0; font-size: 19pt; }
.lead { margin-top: 5mm; color: #526b79; font-size: 12pt; }
.identity { display: flex; gap: 10mm; margin-top: 8mm; padding-top: 5mm; border-top: 1px solid #d0e4e2; }
.identity div { display: flex; flex-direction: column; gap: 1.5mm; }
.identity small { font-size: 7.5pt; color: #68808e; font-weight: 700; letter-spacing: .5px; }
.identity b { color: #173f52; font-size: 10.5pt; }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; margin: 3mm 0; }
th { background: #edf4f6; color: #28485a; text-align: left; font-size: 8pt; }
th, td { border: 1px solid #dbe5e9; padding: 2.5mm 2.3mm; vertical-align: top; }
.pass { color: #187455; font-weight: 700; }
.note { margin: 4mm 0; border-left: 3px solid #0f766e; background: #f2f8f8; padding: 3.5mm 4mm; font-size: 9.3pt; }
.source { margin-top: 4mm; color: #607484; font-size: 8.5pt; }
a { color: #13786d; text-decoration: none; }
.panel { border: 1px solid #dce7ec; border-radius: 2mm; padding: 3.5mm 4mm; margin: 4mm 0; }
.panel h3 { margin-bottom: 2mm; }
.panel p { font-size: 9.2pt; }
figure { margin: 3mm 0 4mm; text-align: center; break-inside: avoid; }
figure img { display: block; margin: 0 auto; object-fit: contain; max-width: 100%; border: 1px solid #e3eaed; }
figcaption { margin-top: 1.5mm; color: #597080; font-size: 8pt; text-align: center; }
.wide img { width: 178mm; height: 84mm; }
.hero-shot img { width: 178mm; height: 130mm; }
.build-shot img { width: 178mm; height: 82mm; }
.network-shot img { width: 178mm; height: 98mm; }
.pair { display: flex; gap: 5mm; align-items: flex-start; }
.pair figure { flex: 1; min-width: 0; }
.pair img { width: 87mm; height: 55mm; }
.caption-note { font-size: 8.5pt; color: #536c7a; margin: 2mm 0 3mm; text-align: center; }
.log-shot img { width: 178mm; height: 80mm; }
.compass-shot img { width: 178mm; height: 148mm; }
.qa-list { margin-top: 5mm; }
.qa { break-inside: avoid; border-bottom: 1px solid #e2eaed; padding: 2.5mm 0 2mm; }
.qa h3 { font-size: 10.2pt; margin-bottom: 1mm; color: #153e54; }
.qa p { margin: .7mm 0; font-size: 9pt; line-height: 1.4; }
.qa p b { color: #0f766e; font-size: 8pt; display: inline-block; width: 9mm; }
.qa .gu { font-family: "Nirmala UI", "Nirmala", "Segoe UI", sans-serif; }
footer { position: absolute; bottom: 8mm; left: 14mm; right: 14mm; border-top: 1px solid #dce6eb; padding-top: 2mm; color: #728593; font-size: 7.5pt; letter-spacing: .5px; }
.cover footer { bottom: 8mm; }
`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>23DCE056 Set B Report</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
const output = path.join(reportDir, '23DCE056_SetB_Report_source.html');
fs.writeFileSync(output, html, 'utf8');
console.log(`Created ${output} with ${pages.length} A4 pages and ${questions.length} bilingual viva questions.`);

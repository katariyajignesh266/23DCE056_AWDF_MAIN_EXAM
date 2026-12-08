const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { setTimeout: sleep } = require('node:timers/promises');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { requireSetting } = require('../config');
const createApp = require('../app');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const events = require('../events/appointmentEvents');
require('../listeners/reminderListener');

const dbName = 'medislot_check_' + randomUUID().replaceAll('-', '');
const secret = randomUUID();
const password = randomUUID();
const date = new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10);
const nextDay = new Date(Date.now() + 86400000 * 6).toISOString().slice(0, 10);
let server, base, doctor, unavailable, patientToken, otherToken, doctorToken, patientId, booked, replacement;

async function call(method, path, body, token) {
  const response = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, data: await response.json(), cache: response.headers.get('X-Cache') };
}
function booking(overrides) {
  return { doctorId: doctor.id, date, timeSlot: '09:00', visitType: 'video', ...overrides };
}
const post = (body, token = patientToken) => call('POST', '/appointments', body, token);
const cancel = (id, token) => call('PATCH', '/appointments/' + id + '/cancel', undefined, token);
const advance = (id, status, token = doctorToken) => call('PATCH', '/appointments/' + id + '/status', { status }, token);
const signup = (email, extra) => call('POST', '/auth/register', { name: 'Test Patient', phone: '9000000001', email, password, ...extra });
const login = (email, pass = password) => call('POST', '/auth/login', { email, password: pass });

before(async () => {
  // This suite owns one fresh database per run; it never tests against clinic records.
  await mongoose.connect(requireSetting('MONGO_URI'), { dbName, serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  [doctor, unavailable] = await Doctor.create([
    { name: 'Test clinician', specialization: 'Medicine', consultationFee: 751 },
    { name: 'Off duty', specialization: 'Medicine', consultationFee: 100, isAvailable: false }
  ]);
  await User.create({ name: 'Test doctor', phone: '9000000002', email: 'doctor@example.test', password: await bcrypt.hash(password, 10), role: 'doctor' });
  server = createApp(secret).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api/v1';
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('exact collection names, timestamps and unique partial slot index', async () => {
  assert.deepEqual([User, Doctor, Appointment].map(m => m.collection.name), ['User', 'Doctor', 'Appointment']);
  assert.ok(doctor.createdAt && doctor.updatedAt);
  const indexes = await Appointment.collection.indexes();
  const slot = indexes.find(i => i.name === 'occupied_slot');
  assert.equal(slot.unique, true);
  assert.deepEqual(slot.partialFilterExpression.status.$in, ['booked', 'checked-in', 'in-consultation', 'completed']);
  assert.ok(indexes.some(i => i.key.patientId === 1 && i.key.date === -1));
});

test('registration forces patient, lowercases email and stores an excluded bcrypt hash', async () => {
  const r = await signup('FIRST@example.test', { role: 'doctor' });
  assert.equal(r.status, 201); assert.equal(r.data.user.role, 'patient'); assert.equal(r.data.user.email, 'first@example.test');
  assert.equal(r.data.user.password, undefined);
  patientId = r.data.user.id;
  assert.equal((await User.findById(patientId)).password, undefined);
  const saved = await User.findById(patientId).select('+password');
  assert.notEqual(saved.password, password); assert.ok(await bcrypt.compare(password, saved.password));
});
test('duplicate email maps to 409 and schema validation to a safe 400 list', async () => {
  assert.equal((await signup('first@example.test')).status, 409);
  const invalid = await signup('bad@example.test', { phone: '12' });
  assert.equal(invalid.status, 400); assert.deepEqual(invalid.data.errors, ['phone is invalid.']);
  assert.equal(invalid.data.stack, undefined);
});
test('patient and doctor logins issue one-hour signed claims; incorrect password returns 401', async () => {
  assert.equal((await signup('other@example.test')).status, 201);
  for (const [email, role] of [['first@example.test', 'patient'], ['other@example.test', 'patient'], ['doctor@example.test', 'doctor']]) {
    const r = await login(email); assert.equal(r.status, 200); assert.equal(r.data.user.password, undefined);
    const claims = jwt.verify(r.data.token, secret);
    assert.equal(claims.role, role); assert.equal(claims.exp - claims.iat, 3600); assert.equal(claims.id, r.data.user.id);
    if (role === 'doctor') doctorToken = r.data.token;
    else if (claims.id === patientId) patientToken = r.data.token;
    else otherToken = r.data.token;
  }
  assert.equal((await login('first@example.test', randomUUID())).status, 401);
});
test('missing, invalid and expired sessions receive 401', async () => {
  const expired = jwt.sign({ id: patientId, role: 'patient' }, secret, { expiresIn: -5 });
  for (const token of [undefined, 'invalid', expired]) assert.equal((await call('GET', '/appointments/my', undefined, token)).status, 401);
});
test('protected actions enforce roles and unknown routes return structured 404', async () => {
  assert.equal((await call('GET', '/appointments/my', undefined, doctorToken)).status, 403);
  assert.equal((await post(booking(), doctorToken)).status, 403);
  assert.equal((await call('PATCH', '/doctors/' + doctor.id, { isAvailable: false }, patientToken)).status, 403);
  assert.equal((await advance(patientId, 'checked-in', patientToken)).status, 403);
  assert.deepEqual((await call('GET', '/missing')).data, { success: false, message: 'Route not found.' });
});
test('booking validation rejects bad calendar days, identifiers, slots and visit types', async () => {
  for (const bad of [{ date: '2000-01-01' }, { date: '2099-02-30' }, { date: 'bad' }, { doctorId: 'x' },
    { doctorId: {} }, { timeSlot: '13:00' }, { visitType: 'home' }]) {
    assert.equal((await post(booking(bad))).status, 400);
  }
  assert.equal(await Appointment.countDocuments(), 0);
});
test('unavailable or unknown doctor returns 400', async () => {
  assert.equal((await post(booking({ doctorId: unavailable.id }))).status, 400);
  assert.equal((await post(booking({ doctorId: new mongoose.Types.ObjectId() }))).status, 400);
});
test('video booking ignores supplied fee, status and patient identity and stores UTC midnight', async () => {
  const r = await post(booking({ fee: 1, status: 'completed', patientId: doctor.id }));
  assert.equal(r.status, 201); booked = r.data.appointment;
  assert.equal(booked.fee, 601); assert.equal(booked.status, 'booked'); assert.equal(booked.patientId, patientId);
  assert.equal(booked.date, date + 'T00:00:00.000Z'); assert.match(booked.appointmentNo, /^MS-/);
});
test('duplicate slot returns a safe 409, non-owner cancellation returns 403', async () => {
  const r = await post(booking(), otherToken);
  assert.equal(r.status, 409); assert.deepEqual(r.data, { success: false, message: 'This appointment slot is already taken.' });
  assert.equal((await cancel(booked._id, otherToken)).status, 403);
});
test('cancellation releases a slot and its response contains doctor details', async () => {
  const r = await cancel(booked._id, patientToken);
  assert.equal(r.status, 200); assert.equal(r.data.appointment.status, 'cancelled'); assert.equal(r.data.appointment.doctorId.name, doctor.name);
  assert.equal((await cancel(booked._id, patientToken)).status, 400);
  assert.equal((await advance(booked._id, 'checked-in')).status, 400);
  const fresh = await post(booking({ visitType: 'in-person' }), otherToken);
  assert.equal(fresh.status, 201); replacement = fresh.data.appointment;
  assert.notEqual(replacement.appointmentNo, booked.appointmentNo); assert.equal(replacement.fee, 751);
});
test('status advances one stage only, rejecting skips, repeats, reversal and terminal changes', async () => {
  assert.equal((await advance(replacement._id, 'completed')).status, 400);
  assert.equal((await advance(replacement._id, 'checked-in')).status, 200);
  assert.equal((await cancel(replacement._id, otherToken)).status, 400);
  assert.equal((await advance(replacement._id, 'checked-in')).status, 400);
  assert.equal((await advance(replacement._id, 'booked')).status, 400);
  assert.equal((await advance(replacement._id, 'in-consultation')).status, 200);
  assert.equal((await advance(replacement._id, 'completed')).status, 200);
  assert.equal((await advance(replacement._id, 'in-consultation')).status, 400);
  assert.equal((await post(booking())).status, 409);
});
test('eight concurrent bookings for one slot produce one 201 and seven 409s', async () => {
  const results = await Promise.all(Array.from({ length: 8 }, () => post(booking({ date: nextDay, timeSlot: '11:00' }))));
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409, 409, 409, 409, 409, 409, 409]);
});
test('all eight slots are accepted; omitted visitType defaults to in-person', async () => {
  for (const timeSlot of ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']) {
    const r = await post(booking({ date: '2098-07-10', timeSlot, visitType: undefined }));
    assert.equal(r.status, 201); assert.equal(r.data.appointment.fee, 751);
  }
});
test('my list isolates owner, sorts dates descending and populates name and specialization', async () => {
  const r = await call('GET', '/appointments/my', undefined, patientToken);
  assert.equal(r.status, 200); const rows = r.data.appointments;
  assert.ok(rows.length >= 2); assert.ok(rows.every(a => a.patientId === patientId));
  assert.deepEqual(rows.map(a => a.date), rows.map(a => a.date).sort().reverse());
  assert.equal(rows[0].doctorId.name, doctor.name); assert.equal(rows[0].doctorId.specialization, doctor.specialization);
});
test('invalid path identifiers and missing appointments return safe 400 and 404', async () => {
  const r = await cancel('bad', patientToken);
  assert.equal(r.status, 400); assert.deepEqual(r.data, { success: false, message: 'Invalid identifier.' });
  assert.equal((await cancel(new mongoose.Types.ObjectId(), patientToken)).status, 404);
});
test('listener is registered once and a malformed internal event is contained', t => {
  assert.equal(events.listenerCount('appointment-booked'), 1);
  const log = t.mock.method(console, 'error', () => {});
  events.emit('appointment-booked', {});
  assert.equal(log.mock.calls[0].arguments[0], '[REMINDER] failed');
});
test('doctor list MISS/HIT, update invalidation, fresh availability and 60-second expiry', async () => {
  const list = () => call('GET', '/doctors');
  assert.equal((await list()).cache, 'MISS'); assert.equal((await list()).cache, 'HIT');
  assert.equal((await call('PATCH', '/doctors/' + doctor.id, { isAvailable: false }, doctorToken)).status, 200);
  const fresh = await list(); assert.equal(fresh.cache, 'MISS');
  assert.equal(fresh.data.doctors.find(d => d._id === doctor.id).isAvailable, false);
  assert.equal((await list()).cache, 'HIT');
  await sleep(60100);
  assert.equal((await list()).cache, 'MISS');
});

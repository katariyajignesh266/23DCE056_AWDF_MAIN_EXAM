const { setTimeout: delay } = require('node:timers/promises');
const events = require('../events/appointmentEvents');

async function remind(appointment) {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = appointment;
    const details = [appointmentNo, doctorName, date.toISOString().slice(0, 10), timeSlot].join(' | ');
    console.log('[REMINDER] start', new Date().toISOString(), details);
    await delay(2000);
    console.log('[REMINDER] done', new Date().toISOString(), details);
  } catch (err) {
    console.error('[REMINDER] failed', new Date().toISOString(), err.name);
  }
}

events.on('appointment-booked', remind);

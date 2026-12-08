const mongoose = require('mongoose');
const { bookingDay, slots, visitTypes } = require('../clinic');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const day = bookingDay(date);
  let message;
  if (!mongoose.isObjectIdOrHexString(doctorId)) message = 'Choose a valid doctor ID.';
  else if (!day) message = 'Enter today or a future date in YYYY-MM-DD format (UTC).';
  else if (!slots.includes(timeSlot)) message = 'Choose one of the eight clinic time slots.';
  else if (!visitTypes.includes(visitType)) message = 'Choose an in-person or video visit.';
  if (message) return res.status(400).json({ success: false, message });
  req.booking = { doctorId, date: day, timeSlot, visitType };
  next();
};

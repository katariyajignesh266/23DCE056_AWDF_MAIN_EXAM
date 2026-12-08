const express = require('express');
const { randomUUID } = require('node:crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const events = require('../events/appointmentEvents');
const { visitFee, stages } = require('../clinic');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();
router.use(authGuard);

router.post('/', authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.isAvailable) return res.status(400).json({ success: false, message: 'This doctor is unavailable.' });
  const appointment = await Appointment.create({
    patientId: req.user.id, doctorId, date, timeSlot, visitType,
    fee: visitFee(doctor.consultationFee, visitType), appointmentNo: 'MS-' + randomUUID()
  });
  events.emit('appointment-booked', { appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date, timeSlot });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: 1, _id: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authorize('patient'), async (req, res) => {
  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, patientId: req.user.id, status: 'booked' },
    { $set: { status: 'cancelled' } }, { returnDocument: 'after', runValidators: true }
  ).populate('doctorId', 'name specialization');
  if (appointment) return res.json({ success: true, appointment });
  const existing = await Appointment.findById(req.params.id).select('patientId');
  if (!existing) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (!existing.patientId.equals(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointments.' });
  }
  res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
});

router.patch('/:id/status', authorize('doctor'), async (req, res) => {
  const requested = req.body?.status;
  const index = stages.indexOf(requested);
  if (index < 1) return res.status(400).json({ success: false, message: 'Choose the next visit status.' });
  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, status: stages[index - 1] }, { $set: { status: requested } }, { returnDocument: 'after', runValidators: true }
  );
  if (appointment) return res.json({ success: true, appointment });
  if (!await Appointment.exists({ _id: req.params.id })) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  res.status(400).json({ success: false, message: 'Visits must advance exactly one stage at a time.' });
});

module.exports = router;

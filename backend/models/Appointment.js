const mongoose = require('mongoose');
const { slots, stages, visitTypes } = require('../clinic');

const appointmentSchema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: slots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...stages, 'cancelled'], default: 'booked' }
}, { collection: 'Appointment', timestamps: true, versionKey: false });

// Only live reservations occupy a slot. The database decides simultaneous writes.
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true, partialFilterExpression: { status: { $in: stages } }, name: 'occupied_slot'
});
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);

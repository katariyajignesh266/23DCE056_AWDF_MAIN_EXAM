const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const visitTypes = ['in-person', 'video'];
const stages = ['booked', 'checked-in', 'in-consultation', 'completed'];
const roles = ['patient', 'doctor', 'admin'];

function visitFee(regularFee, type) {
  return type === 'video' ? Math.round(regularFee * 0.8) : regularFee;
}

// A booking is a calendar day. Compare canonical UTC dates, even in another timezone.
function bookingDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  if (value < new Date().toISOString().slice(0, 10)) return null;
  return date;
}

module.exports = { slots, visitTypes, stages, roles, visitFee, bookingDay };

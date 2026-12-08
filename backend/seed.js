const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { requireSetting } = require('./config');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Asha Mehta', specialization: 'General medicine', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Kavya Shah', specialization: 'Dermatology', consultationFee: 751, isAvailable: true },
  { name: 'Dr. Neel Patel', specialization: 'Cardiology', consultationFee: 950, isAvailable: false }
];

async function seed() {
  const email = requireSetting('DOCTOR_EMAIL').trim().toLowerCase();
  const password = requireSetting('DOCTOR_PASSWORD');
  if (Buffer.byteLength(password) > 72) throw new Error('Doctor password exceeds 72 UTF-8 bytes.');
  await mongoose.connect(requireSetting('MONGO_URI'));
  await User.init();
  const existing = await User.findOne({ email });
  if (existing && existing.role !== 'doctor') throw new Error('Choose an unused doctor email.');
  if (!existing) await User.create({
    name: 'Clinic Doctor', email, phone: '9000000000', role: 'doctor', password: await bcrypt.hash(password, 12)
  });
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }
  console.log('Clinic directory and doctor login are ready.');
}

seed().catch(err => { console.error('Seed failed:', err.name); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());

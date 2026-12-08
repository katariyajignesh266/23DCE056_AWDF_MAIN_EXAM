const mongoose = require('mongoose');
const { requireSetting } = require('./config');
const createApp = require('./app');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
require('./listeners/reminderListener');

async function start() {
  const port = Number(requireSetting('PORT'));
  const app = createApp(requireSetting('JWT_SECRET'));
  await mongoose.connect(requireSetting('MONGO_URI'), { serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  const server = app.listen(port, () => console.log('MediSlot API listening on port', server.address().port));
  server.on('error', async err => {
    console.error('HTTP startup failed:', err.code);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}
start().catch(async err => {
  console.error('API startup failed:', err.name, 'Check the root .env file, MongoDB and indexes.');
  await mongoose.disconnect();
  process.exitCode = 1;
});

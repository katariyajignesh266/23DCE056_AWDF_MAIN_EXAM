const express = require('express');
const requestLogger = require('./middleware/requestLogger');
const auth = require('./routes/auth');
const doctors = require('./routes/doctors');
const appointments = require('./routes/appointments');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

module.exports = function createApp(jwtSecret) {
  const app = express();
  app.locals.jwtSecret = jwtSecret;
  app.disable('x-powered-by');
  app.disable('etag');
  app.use(requestLogger);
  app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/v1/auth', auth);
  app.use('/api/v1/doctors', doctors);
  app.use('/api/v1/appointments', appointments);
  app.use(notFound);
  app.use(errorHandler);
  return app;
};

module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = 500;
  let message = 'The request could not be completed.';
  let errors;
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Check the highlighted fields.';
    errors = Object.values(err.errors).map(e => e.path + (e.kind === 'required' ? ' is required.' : ' is invalid.'));
  } else if (err.code === 11000) {
    status = 409;
    if (err.keyPattern?.doctorId) message = 'This appointment slot is already taken.';
    else if (err.keyPattern?.email) message = 'This email is already registered.';
    else message = 'A record with this identifier already exists.';
  } else if (err.name === 'CastError' || err.type === 'entity.parse.failed') {
    status = 400;
    message = err.name === 'CastError' ? 'Invalid identifier.' : 'Invalid JSON body.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  } else {
    console.error('Request failed:', err.name);
  }
  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { roles } = require('../clinic');

module.exports = function authGuard(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '');
  try {
    if (!match) throw new Error();
    const claims = jwt.verify(match[1], req.app.locals.jwtSecret, { algorithms: ['HS256'] });
    if (!mongoose.isObjectIdOrHexString(claims.id) || !roles.includes(claims.role)) throw new Error();
    req.user = { id: claims.id, role: claims.role };
  } catch {
    return res.status(401).json({ success: false, message: 'Please sign in again.' });
  }
  next();
};

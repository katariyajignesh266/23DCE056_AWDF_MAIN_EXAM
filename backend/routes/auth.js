const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const publicUser = ({ _id, name, email, phone, role }) => ({ id: _id, name, email, phone, role });

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (![name, email, phone, password].every(v => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ success: false, message: 'Name, email, phone and password are required.' });
  }
  if (Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Password must fit within 72 UTF-8 bytes.' });
  }
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12), role: 'patient' });
  res.status(201).json({ success: true, user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || Buffer.byteLength(password) > 72 || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, req.app.locals.jwtSecret, { expiresIn: '1h', algorithm: 'HS256' });
  res.json({ success: true, token, user: publicUser(user) });
});

module.exports = router;

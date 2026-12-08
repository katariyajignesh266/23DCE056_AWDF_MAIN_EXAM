const express = require('express');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 60, useClones: false });
const key = 'doctors:all';
let revision = 0;

router.get('/', async (req, res) => {
  const cached = cache.get(key);
  if (cached) return res.set('X-Cache', 'HIT').json({ success: true, doctors: cached });
  const readRevision = revision;
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  // A read started before an availability change must not repopulate the cache.
  if (readRevision === revision) cache.set(key, doctors);
  res.set('X-Cache', 'MISS').json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const { isAvailable } = req.body || {};
  if (typeof isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, message: 'Send isAvailable as true or false.' });
  }
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, { $set: { isAvailable } }, { returnDocument: 'after', runValidators: true });
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
  revision++;
  cache.del(key);
  res.json({ success: true, doctor });
});

module.exports = router;

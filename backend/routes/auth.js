const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const router = express.Router();
const issueTokens = (user) => ({
  accessToken: jwt.sign({ sub: user.id }, config.accessSecret, { expiresIn: config.accessExpiresIn }),
  refreshToken: jwt.sign({ sub: user.id }, config.refreshSecret, { expiresIn: config.refreshExpiresIn })
});
const validPassword = (password) => typeof password === 'string'
  && password.length >= 6 && Buffer.byteLength(password, 'utf8') <= 72;

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || !validPassword(password)) {
    return res.status(400).json({ error: 'Valid name, email and password (at least 6 characters and at most 72 bytes) are required' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ where: { email: normalizedEmail } })) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 10) });
  const safe = await User.findByPk(user.id);
  res.status(201).json({ user: safe, ...issueTokens(safe) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  const user = await User.scope('withPassword').findOne({ where: { email: email.trim().toLowerCase() } });
  if (!user || Buffer.byteLength(password, 'utf8') > 72 || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const safe = await User.findByPk(user.id);
  res.json({ user: safe, ...issueTokens(safe) });
}));

router.post('/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (typeof refreshToken !== 'string' || !refreshToken) return res.status(400).json({ error: 'refreshToken is required' });
  let payload;
  try {
    payload = jwt.verify(refreshToken, config.refreshSecret);
  } catch (error) {
    return res.status(401).json({ error: error.name === 'TokenExpiredError' ? 'Refresh token expired' : 'Invalid refresh token' });
  }
  const user = await User.findByPk(payload.sub);
  if (!user) return res.status(401).json({ error: 'User not found' });
  res.json(issueTokens(user));
}));

router.get('/me', authenticate, (req, res) => res.json(req.user));
module.exports = router;

const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');

async function authenticate(req, res, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ error: 'Authorization token required' });

  let payload;
  try {
    payload = jwt.verify(match[1], config.accessSecret);
  } catch (error) {
    return res.status(401).json({ error: error.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid token' });
  }
  try {
    const user = await User.findByPk(payload.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { authenticate };

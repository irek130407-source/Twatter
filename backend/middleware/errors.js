const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ error: 'Record already exists' });
  if (error.name === 'SequelizeValidationError') return res.status(400).json({ error: error.errors.map((item) => item.message).join(', ') });
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = { asyncHandler, errorHandler };

const express = require('express');
const { Comment } = require('../models');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');
const { validContent, author } = require('./posts');

const router = express.Router();
const findComment = (id) => Comment.findByPk(id, { include: [author] });

router.get('/:id', asyncHandler(async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  res.json(comment);
}));

router.put('/:id', authenticate, asyncHandler(async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.authorId !== req.user.id) return res.status(403).json({ error: 'Not your comment' });
  if (!validContent(req.body.content, 1000)) return res.status(400).json({ error: 'content must contain 1 to 1000 characters' });
  await comment.update({ content: req.body.content.trim() });
  res.json(comment);
}));

router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.authorId !== req.user.id) return res.status(403).json({ error: 'Not your comment' });
  await comment.destroy();
  res.json({ message: 'Comment deleted successfully' });
}));

module.exports = router;

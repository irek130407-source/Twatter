const express = require('express');
const { Op, fn, col } = require('sequelize');
const { Post, Comment, Like, User } = require('../models');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const router = express.Router();
const author = { model: User, as: 'author', attributes: ['id', 'name'] };
const findPost = (id) => Post.findByPk(id, { include: [author] });
const validContent = (content, limit) => typeof content === 'string'
  && content.trim().length > 0 && Array.from(content.trim()).length <= limit;

async function addCounts(posts) {
  if (!posts.length) return [];
  const ids = posts.map((post) => post.id);
  const count = (model) => model.findAll({
    attributes: ['postId', [fn('COUNT', col('id')), 'count']],
    where: { postId: { [Op.in]: ids } },
    group: ['postId'],
    raw: true
  });
  const [likes, comments] = await Promise.all([count(Like), count(Comment)]);
  const likesByPost = new Map(likes.map((item) => [item.postId, Number(item.count)]));
  const commentsByPost = new Map(comments.map((item) => [item.postId, Number(item.count)]));
  return posts.map((post) => ({
    ...post.toJSON(),
    likesCount: likesByPost.get(post.id) || 0,
    commentsCount: commentsByPost.get(post.id) || 0
  }));
}

router.get('/', asyncHandler(async (req, res) => {
  const posts = await Post.findAll({ include: [author], order: [['createdAt', 'DESC'], ['id', 'DESC']] });
  res.json(await addCounts(posts));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json((await addCounts([post]))[0]);
}));

router.post('/', authenticate, asyncHandler(async (req, res) => {
  if (!validContent(req.body.content, 280)) return res.status(400).json({ error: 'content must contain 1 to 280 characters' });
  const post = await Post.create({ content: req.body.content.trim(), authorId: req.user.id });
  res.status(201).json((await addCounts([await findPost(post.id)]))[0]);
}));

router.put('/:id', authenticate, asyncHandler(async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.user.id) return res.status(403).json({ error: 'Not your post' });
  if (!validContent(req.body.content, 280)) return res.status(400).json({ error: 'content must contain 1 to 280 characters' });
  await post.update({ content: req.body.content.trim() });
  res.json((await addCounts([post]))[0]);
}));

router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.user.id) return res.status(403).json({ error: 'Not your post' });
  await post.destroy();
  res.json({ message: 'Post deleted successfully' });
}));

router.get('/:id/comments', asyncHandler(async (req, res) => {
  if (!(await Post.findByPk(req.params.id))) return res.status(404).json({ error: 'Post not found' });
  res.json(await Comment.findAll({ where: { postId: req.params.id }, include: [author], order: [['createdAt', 'ASC'], ['id', 'ASC']] }));
}));

router.post('/:id/comments', authenticate, asyncHandler(async (req, res) => {
  if (!(await Post.findByPk(req.params.id))) return res.status(404).json({ error: 'Post not found' });
  if (!validContent(req.body.content, 1000)) return res.status(400).json({ error: 'content must contain 1 to 1000 characters' });
  const comment = await Comment.create({ content: req.body.content.trim(), postId: req.params.id, authorId: req.user.id });
  res.status(201).json(await Comment.findByPk(comment.id, { include: [author] }));
}));

router.post('/:id/like', authenticate, asyncHandler(async (req, res) => {
  if (!(await Post.findByPk(req.params.id))) return res.status(404).json({ error: 'Post not found' });
  try {
    await Like.create({ postId: req.params.id, userId: req.user.id });
  } catch (error) {
    if (error.name !== 'SequelizeUniqueConstraintError') throw error;
  }
  res.json({ likesCount: await Like.count({ where: { postId: req.params.id } }) });
}));

router.delete('/:id/like', authenticate, asyncHandler(async (req, res) => {
  if (!(await Post.findByPk(req.params.id))) return res.status(404).json({ error: 'Post not found' });
  await Like.destroy({ where: { postId: req.params.id, userId: req.user.id } });
  res.json({ likesCount: await Like.count({ where: { postId: req.params.id } }) });
}));

module.exports = { router, validContent, author };

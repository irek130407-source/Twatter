const bcrypt = require('bcryptjs');
const sequelize = require('../database');
const { User, Post, Comment, Like } = require('../models');

async function seedDatabase() {
  if (await User.count()) return;
  await sequelize.transaction(async (transaction) => {
    const passwordHash = await bcrypt.hash('user123', 10);
    const alice = await User.create({ name: 'Алиса', email: 'alice@example.com', passwordHash }, { transaction });
    const boris = await User.create({ name: 'Борис', email: 'boris@example.com', passwordHash }, { transaction });
    const post = await Post.create({ content: 'Привет, Щебетатель!', authorId: alice.id }, { transaction });
    await Post.create({ content: 'Это мой первый щебет.', authorId: boris.id }, { transaction });
    await Comment.create({ content: 'Привет!', postId: post.id, authorId: boris.id }, { transaction });
    await Like.create({ postId: post.id, userId: boris.id }, { transaction });
  });
  console.log('Seeded example users and posts');
}

module.exports = seedDatabase;

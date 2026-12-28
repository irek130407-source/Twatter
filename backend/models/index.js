const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true, len: [1, 100] } },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  passwordHash: { type: DataTypes.STRING, allowNull: false }
}, {
  tableName: 'users',
  defaultScope: { attributes: { exclude: ['passwordHash'] } },
  scopes: { withPassword: { attributes: { include: ['passwordHash'] } } }
});

const Post = sequelize.define('Post', {
  content: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true, len: [1, 280] } }
}, { tableName: 'posts' });

const Comment = sequelize.define('Comment', {
  content: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true, len: [1, 1000] } }
}, { tableName: 'comments' });

const Like = sequelize.define('Like', {}, {
  tableName: 'likes',
  indexes: [{ unique: true, fields: ['postId', 'userId'] }]
});

User.hasMany(Post, { as: 'posts', foreignKey: { name: 'authorId', allowNull: false }, onDelete: 'CASCADE' });
Post.belongsTo(User, { as: 'author', foreignKey: 'authorId' });
User.hasMany(Comment, { as: 'comments', foreignKey: { name: 'authorId', allowNull: false }, onDelete: 'CASCADE' });
Comment.belongsTo(User, { as: 'author', foreignKey: 'authorId' });
Post.hasMany(Comment, { as: 'comments', foreignKey: { name: 'postId', allowNull: false }, onDelete: 'CASCADE' });
Comment.belongsTo(Post, { as: 'post', foreignKey: 'postId' });
User.hasMany(Like, { as: 'likes', foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Like.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Post.hasMany(Like, { as: 'likes', foreignKey: { name: 'postId', allowNull: false }, onDelete: 'CASCADE' });
Like.belongsTo(Post, { as: 'post', foreignKey: 'postId' });

module.exports = { User, Post, Comment, Like };

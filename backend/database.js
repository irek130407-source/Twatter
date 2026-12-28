const { Sequelize } = require('sequelize');
const path = require('path');

module.exports = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_STORAGE || path.join(__dirname, 'database.db'),
  logging: false
});

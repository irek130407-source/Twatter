const express = require('express');
const cors = require('cors');
const sequelize = require('./database');
const { errorHandler } = require('./middleware/errors');
const seedDatabase = require('./seeds/data');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts').router);
app.use('/api/comments', require('./routes/comments'));
app.get('/health', (req, res) => res.json({ status: 'OK' }));
app.use(errorHandler);

async function initialize({ seed = true } = {}) {
  await sequelize.sync();
  if (seed) await seedDatabase();
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  initialize()
    .then(() => app.listen(port, () => console.log(`Server is running on http://localhost:${port}`)))
    .catch((error) => {
      console.error('Error starting server:', error);
      process.exitCode = 1;
    });
}

module.exports = { app, initialize };

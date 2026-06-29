const express = require('express');
const createRouter = require('./routes');

function createApp(db) {
  const app = express();

  app.use(express.json());

  app.use('/', createRouter(db));

  // Health check
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}

module.exports = createApp;

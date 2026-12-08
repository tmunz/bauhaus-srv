require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createStore } = require('./store');
const { parseCombination, toKey, buildRanking } = require('./combination');

const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim().replace(/\/$/, ''))
  : ['http://localhost:8888'];

function createApp(store = createStore()) {
  const app = express();

  app.use(cors({
    origin(origin, callback) {
      // requests without origin (curl, health checks) are allowed, browsers only from allowed origins
      callback(null, !origin || ALLOWED_ORIGINS.includes(origin));
    },
  }));
  app.use(express.json({ limit: '1kb' }));

  app.get('/health', (req, res) => {
    res.json({ status: 'OK', storage: store.type, timestamp: new Date().toISOString() });
  });

  app.get('/api/combinations', async (req, res, next) => {
    try {
      res.json(buildRanking(await store.counts()));
    } catch (e) {
      next(e);
    }
  });

  app.post('/api/combinations', async (req, res, next) => {
    const combination = parseCombination(req.body);
    if (!combination) {
      return res.status(400).json({
        error: 'invalid_combination',
        message: 'Expected { circle, triangle, square } each set to a different one of red, blue, yellow',
      });
    }
    try {
      await store.increment(toKey(combination));
      res.status(201).json(buildRanking(await store.counts()));
    } catch (e) {
      next(e);
    }
  });

  app.use((req, res) => res.status(404).json({ error: 'not_found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}

const app = createApp();

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`bauhaus-srv listening on http://localhost:${port}`);
    console.log('Allowed origins:', ALLOWED_ORIGINS);
  });
}

module.exports = app;
module.exports.createApp = createApp;

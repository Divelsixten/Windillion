'use strict';

const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const BLOCKED_PREFIXES = [
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/relay',
  '/node_modules',
  '/ai-worker.js',
];

app.use((req, res, next) => {
  const normalized = path.posix.normalize(req.path).toLowerCase();
  if (
    normalized.startsWith('/.') ||
    BLOCKED_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(prefix + '/'))
  ) {
    return res.status(404).end();
  }
  next();
});

app.use(express.static(ROOT, { index: 'index.html' }));

app.listen(PORT, HOST, () => {
  console.log(`1 in a Windillion listening on http://${HOST}:${PORT}`);
});

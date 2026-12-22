'use strict';

const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
};

const gzipCache = new Map();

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

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const rel = req.path === '/' ? '/index.html' : req.path;
  const ext = path.extname(rel).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime) return next();

  const filePath = path.resolve(ROOT, '.' + path.posix.normalize(rel));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) return res.status(404).end();

  let stat;
  try {
    stat = fs.statSync(filePath);
    if (!stat.isFile()) return next();
  } catch {
    return next();
  }

  const versioned = typeof req.query.v === 'string' && req.query.v.length > 0;
  if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-cache');
  } else if (versioned) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=300');
  }

  res.setHeader('Content-Type', mime);
  res.setHeader('Vary', 'Accept-Encoding');

  if (!/\bgzip\b/i.test(req.headers['accept-encoding'] || '')) return next();

  let cached = gzipCache.get(filePath);
  if (!cached || cached.mtimeMs !== stat.mtimeMs) {
    const raw = fs.readFileSync(filePath);
    cached = { mtimeMs: stat.mtimeMs, gz: zlib.gzipSync(raw, { level: 6 }) };
    gzipCache.set(filePath, cached);
  }

  res.setHeader('Content-Encoding', 'gzip');
  res.setHeader('Content-Length', cached.gz.length);
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).send(cached.gz);
});

app.use(express.static(ROOT, { index: 'index.html' }));

app.listen(PORT, HOST, () => {
  console.log(`1 in a Windillion listening on http://${HOST}:${PORT}`);
});

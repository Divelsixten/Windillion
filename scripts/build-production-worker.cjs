#!/usr/bin/env node
'use strict';
// Embeds topic-prompts.json and src/admin-ui.html into production-worker.js.
// Usage:
//   node scripts/build-production-worker.cjs         (updates production-worker.js)
//   node scripts/build-production-worker.cjs --check (exits non-zero if out of sync)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const promptsPath = path.join(root, 'topic-prompts.json');
const adminUiPath = path.join(root, 'src', 'admin-ui.html');
const workerPath = path.join(root, 'production-worker.js');
const checkOnly = process.argv.includes('--check');

const workerSrc = fs.readFileSync(workerPath, 'utf8');
const topicsMatch = workerSrc.match(/const TOPICS=new Set\((\[.*?\])\);/);
if (!topicsMatch) throw Error('Could not locate TOPICS in production-worker.js');
const topics = JSON.parse(topicsMatch[1]);

const parsed = JSON.parse(fs.readFileSync(promptsPath, 'utf8'));
const keys = Object.keys(parsed);
if (keys.length !== topics.length || topics.some(t => !parsed[t])) {
  throw Error(`topic-prompts.json keys (${keys.length}) do not match canonical TOPICS (${topics.length})`);
}

const canonical = {};
for (const t of topics) {
  const entry = parsed[t];
  if (!entry || typeof entry.generate !== 'string' || typeof entry.check !== 'string' || !entry.generate.trim() || !entry.check.trim()) {
    throw Error(`Invalid generate/check text for topic: ${t}`);
  }
  canonical[t] = { generate: entry.generate.trim(), check: entry.check.trim() };
}

const canonicalJson = JSON.stringify(canonical);
const hash = crypto.createHash('sha256').update(canonicalJson, 'utf8').digest('hex');

const START = '// BEGIN_DEFAULT_TOPIC_PROMPTS';
const END = '// END_DEFAULT_TOPIC_PROMPTS';
const startIdx = workerSrc.indexOf(START);
const endIdx = workerSrc.indexOf(END);
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  throw Error('Markers BEGIN_DEFAULT_TOPIC_PROMPTS / END_DEFAULT_TOPIC_PROMPTS not found in production-worker.js');
}

const block = `${START}\nconst DEFAULT_TOPIC_PROMPTS_HASH206=${JSON.stringify(hash)};\nconst DEFAULT_TOPIC_PROMPTS206=Object.freeze(${canonicalJson});\n${END}`;
let nextSrc = workerSrc.slice(0, startIdx) + block + workerSrc.slice(endIdx + END.length);

// Embed src/admin-ui.html and verify its inline <script> syntax
const adminHtml = fs.readFileSync(adminUiPath, 'utf8');
const scriptMatch = adminHtml.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) throw Error('Could not find <script> block in src/admin-ui.html');
new Function(scriptMatch[1]);

const lines = nextSrc.split('\n');
const adminLineIdx = lines.findIndex(l => l.startsWith('const adminHTML='));
if (adminLineIdx === -1) throw Error('const adminHTML= line not found in production-worker.js');
lines[adminLineIdx] = 'const adminHTML=' + JSON.stringify(adminHtml) + ';';
nextSrc = lines.join('\n');

if (checkOnly) {
  if (nextSrc !== workerSrc) {
    console.error('production-worker.js is out of sync with topic-prompts.json / src/admin-ui.html. Run: node scripts/build-production-worker.cjs');
    process.exit(1);
  }
  console.log(`OK · production-worker.js matches topic-prompts.json (${topics.length} topics, sha256=${hash.slice(0, 12)}) & src/admin-ui.html (${adminHtml.length} chars)`);
} else {
  fs.writeFileSync(workerPath, nextSrc, 'utf8');
  console.log(`Updated production-worker.js (${topics.length} topics, sha256=${hash.slice(0, 12)}, adminUI=${adminHtml.length} chars)`);
}

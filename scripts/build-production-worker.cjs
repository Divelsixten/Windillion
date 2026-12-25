#!/usr/bin/env node
'use strict';
// Embeds topic-prompts.json into production-worker.js as the single bundled default ruleset.
// Usage:
//   node scripts/build-production-worker.cjs         (updates production-worker.js)
//   node scripts/build-production-worker.cjs --check (exits non-zero if out of sync)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const promptsPath = path.join(root, 'topic-prompts.json');
const workerPath = path.join(root, 'production-worker.js');
const checkOnly = process.argv.includes('--check');

const workerSrc = fs.readFileSync(workerPath, 'utf8');
const topicsMatch = workerSrc.match(/const TOPICS=new Set\((\[.*?\])\);/);
if (!topicsMatch) throw Error('Could not locate TOPICS in production-worker.js');
const topics = JSON.parse(topicsMatch[1]);

const rawPrompts = fs.readFileSync(promptsPath, 'utf8');
const parsed = JSON.parse(rawPrompts);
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
const nextSrc = workerSrc.slice(0, startIdx) + block + workerSrc.slice(endIdx + END.length);

if (checkOnly) {
  if (nextSrc !== workerSrc) {
    console.error('production-worker.js is out of sync with topic-prompts.json. Run: node scripts/build-production-worker.cjs');
    process.exit(1);
  }
  console.log(`OK · production-worker.js matches topic-prompts.json (${topics.length} topics, sha256=${hash.slice(0, 12)})`);
} else {
  fs.writeFileSync(workerPath, nextSrc, 'utf8');
  console.log(`Updated production-worker.js (${topics.length} topics, sha256=${hash.slice(0, 12)})`);
}

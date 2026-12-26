#!/usr/bin/env node
'use strict';
// Automated acceptance tests for Windillion topic prompts, worker integration, versioning, and admin API.
// Runs completely offline with an in-memory SQLite-like mock DB and simulated LLM responses.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const root = __dirname;
const workerSrc = fs.readFileSync(path.join(root, 'production-worker.js'), 'utf8');
const promptsJson = JSON.parse(fs.readFileSync(path.join(root, 'topic-prompts.json'), 'utf8'));

// Load production-worker.js into an isolated VM context so we can test internal functions directly without modifying exports.
function loadWorker(mockFetch) {
  const transformed = workerSrc
    .replace(/\bexport default\s*\{/, 'const __workerExport = {')
    + `\n;globalThis.__W = { TOPICS, defaults, config19, apply195, ask19, criteria193, scope1923, admin19, adminHTML, work19, mixed192, recover192, package1923, DEFAULT_TOPIC_PROMPTS206, DEFAULT_TOPIC_PROMPTS_HASH206, validateTopicPrompts206, findDuplicateJsonKeys206, buildTopicPromptBlock206, buildAsk19Messages206, composeProductionPrompt206, TOPIC_PROMPT_MAX_CHARS206, TOPIC_PROMPT_MAX_BYTES206 };`;
  const ctx = vm.createContext({
    console, URL, URLSearchParams, Response, Request, Headers, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, fetch: mockFetch, AbortSignal, setTimeout, clearTimeout,
    Date, Math, JSON, Object, Array, Map, Set, Number, String, Boolean, Error, SyntaxError, RegExp, Promise, Uint8Array, Intl, btoa, atob
  });
  vm.runInContext(transformed, ctx, { filename: 'production-worker.js' });
  return ctx.__W;
}

// Minimal deterministic in-memory mock matching Turso205 / D1 prepare().bind().all()/first()/run()/batch()
function createMockDb() {
  const state = {
    settings: [],
    topic_rulesets206: new Map(),
    logs: [],
    learning195: new Map(),
    admin_auth: new Map(),
    questions: [],
    jobs: [],
    jobcontrol191: new Map(),
    drafts192: new Map(),
    recovery192: new Map(),
    concepts192: new Map(),
    prepared192: new Map(),
    production191: [],
    questionjob191: [],
    proto047: [],
    protoConfig047: { k: 1, enabled: 0, last: 0, manifest: null },
    nvcooldown1923: new Map(),
    nvrequests1923: [],
    migrationReady: true
  };
  let nextSettingId = 1;
  let nextQuestionId = 1;
  let lastChanges = 0;

  function execSql(sql, args) {
    const s = sql.replace(/\s+/g, ' ').trim();
    lastChanges = 0;
    if (/^CREATE TABLE|^CREATE (UNIQUE )?INDEX|^INSERT OR IGNORE INTO protoConfig047/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/FROM migration205/i.test(s)) return { results: [{ state: '{"phase":"ready"}' }], meta: { changes: 0 } };
    if (/^SELECT \* FROM settings WHERE id=\?$/i.test(s)) {
      const row = state.settings.find(r => r.id === Number(args[0]));
      return { results: row ? [row] : [], meta: { changes: 0 } };
    }
    if (/^SELECT \* FROM settings ORDER BY id DESC LIMIT 1$/i.test(s)) {
      const row = state.settings.length ? state.settings[state.settings.length - 1] : null;
      return { results: row ? [row] : [], meta: { changes: 0 } };
    }
    if (/^SELECT id,at,data FROM settings ORDER BY id DESC$/i.test(s)) {
      return { results: [...state.settings].reverse(), meta: { changes: 0 } };
    }
    if (/^SELECT at FROM settings WHERE id=\?$/i.test(s)) {
      const row = state.settings.find(r => r.id === Number(args[0]));
      return { results: row ? [{ at: row.at }] : [], meta: { changes: 0 } };
    }
    if (/^INSERT OR IGNORE INTO topic_rulesets206/i.test(s)) {
      const [hash, created, data] = args;
      if (!state.topic_rulesets206.has(hash)) { state.topic_rulesets206.set(hash, { hash, created, data }); lastChanges = 1; }
      return { results: [], meta: { changes: lastChanges } };
    }
    if (/^SELECT data FROM topic_rulesets206 WHERE hash=\?$/i.test(s)) {
      const row = state.topic_rulesets206.get(args[0]);
      return { results: row ? [{ data: row.data }] : [], meta: { changes: 0 } };
    }
    if (/^INSERT INTO settings\(at,data\) SELECT \?,\? WHERE coalesce\(\(SELECT max\(id\) FROM settings\),0\)=\? RETURNING id$/i.test(s)) {
      const [at, data, expected] = args;
      const curMax = state.settings.length ? state.settings[state.settings.length - 1].id : 0;
      if (curMax !== Number(expected)) return { results: [], meta: { changes: 0 } };
      const id = Math.max(nextSettingId, curMax + 1); nextSettingId = id + 1;
      state.settings.push({ id, at, data });
      lastChanges = 1;
      return { results: [{ id }], meta: { changes: 1 } };
    }
    if (/^INSERT INTO settings\(at,data\) VALUES\(\?,\?\)$/i.test(s)) {
      const [at, data] = args;
      const id = nextSettingId++;
      state.settings.push({ id, at, data });
      lastChanges = 1;
      return { results: [{ id }], meta: { changes: 1 } };
    }
    if (/^INSERT INTO logs/i.test(s)) {
      state.logs.push({ at: args[0], actor: args[1], action: args[2], detail: args[3] });
      return { results: [], meta: { changes: 1 } };
    }
    if (/^SELECT \* FROM learning195$/i.test(s)) {
      return { results: [...state.learning195.entries()].map(([k, data]) => ({ k, data })), meta: { changes: 0 } };
    }
    if (/^SELECT 1 FROM admin_auth/i.test(s)) {
      const row = state.admin_auth.get(args[0]);
      return { results: row && row.n === 0 && row.expires > args[1] ? [{ 1: 1 }] : [], meta: { changes: 0 } };
    }
    if (/^SELECT 1 FROM jobs WHERE id=\?/i.test(s)) return { results: [{ 1: 1 }], meta: { changes: 0 } };
    if (/^SELECT untilms FROM nvcooldown1923/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/^INSERT INTO nvrequests1923/i.test(s)) return { results: [{ id: 1 }], meta: { changes: 1 } };
    if (/^SELECT payload FROM drafts192 WHERE k=\?$/i.test(s)) {
      const p = state.drafts192.get(args[0]);
      return { results: p ? [{ payload: p }] : [], meta: { changes: 0 } };
    }
    if (/^INSERT OR REPLACE INTO drafts192/i.test(s)) {
      state.drafts192.set(args[0], args[1]);
      return { results: [], meta: { changes: 1 } };
    }
    if (/^DELETE FROM drafts192/i.test(s)) {
      state.drafts192.delete(args[0]);
      return { results: [], meta: { changes: 1 } };
    }
    if (/^UPDATE proto047 SET state='assigned'/i.test(s)) {
      const ready = state.proto047.find(p => p.state === 'ready');
      if (!ready) return { results: [], meta: { changes: 0 } };
      ready.state = 'assigned'; ready.job = args[0]; ready.offset = args[1];
      return { results: [{ id: ready.id, topic: ready.topic, de: ready.de, en: ready.en, examples: ready.examples }], meta: { changes: 1 } };
    }
    if (/^SELECT q\.topic,q\.de FROM json_each/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/^SELECT de,quality AS playerQuality/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/^SELECT \* FROM questions WHERE id=\?$/i.test(s)) {
      const q = state.questions.find(x => x.id === Number(args[0]));
      return { results: q ? [q] : [], meta: { changes: 0 } };
    }
    if (/^SELECT \* FROM recovery192 WHERE q=\?$/i.test(s)) {
      const r = state.recovery192.get(Number(args[0]));
      return { results: r ? [r] : [], meta: { changes: 0 } };
    }
    if (/^SELECT de FROM questions WHERE topic=\?/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/^SELECT 1 FROM questions WHERE id!=\?/i.test(s) || /^SELECT 1 FROM concepts192/i.test(s)) return { results: [], meta: { changes: 0 } };
    if (/^INSERT OR IGNORE INTO questions/i.test(s)) {
      const q = { id: nextQuestionId++, topic: args[0], de: args[1], en: args[2], fingerprint: args[3], state: args[4], created: args[5], checked: args[6], original: args[7], review: args[8], quality: args[9], model: args[10], version: args[11] };
      state.questions.push(q);
      return { results: [], meta: { changes: 1 } };
    }
    if (/^UPDATE questions SET|^UPDATE recovery192 SET|^UPDATE jobs SET|^UPDATE proto047 SET|^INSERT OR REPLACE INTO concepts192|^INSERT OR REPLACE INTO prepared192|^INSERT INTO production191|^INSERT OR IGNORE INTO questionjob191|^INSERT OR IGNORE INTO recovery192/i.test(s)) {
      return { results: [], meta: { changes: 1 } };
    }
    return { results: [], meta: { changes: 0 } };
  }

  const db = {
    state,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async all() { return execSql(sql, args); },
            async run() { return execSql(sql, args); },
            async first(col) { const r = execSql(sql, args).results[0] ?? null; return col && r ? r[col] : r; }
          };
        },
        async all() { return execSql(sql, []); },
        async run() { return execSql(sql, []); },
        async first(col) { const r = execSql(sql, []).results[0] ?? null; return col && r ? r[col] : r; }
      };
    },
    async batch(stmts) {
      const out = [];
      for (const st of stmts) out.push(await st.all());
      return out;
    }
  };
  return db;
}

(async () => {
  const capturedCalls = [];
  let nextMockResponder = null;
  const mockFetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    capturedCalls.push({ url, messages: body.messages, model: body.model });
    if (!nextMockResponder) throw Error('Unexpected fetch call to ' + url);
    const content = nextMockResponder(body, capturedCalls.length);
    return new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(content) } }], usage: { total_tokens: 120 } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const W = loadWorker(mockFetch);
  const topics = [...W.TOPICS];

  // =========================================================================
  // 1. 100 canonical topics, 200 non-empty English texts, no duplicates/placeholders, build sync
  // =========================================================================
  assert.strictEqual(topics.length, 100, 'Expected 100 canonical topics');
  assert.strictEqual(Object.keys(promptsJson).length, 100, 'topic-prompts.json must have 100 topics');
  assert.deepStrictEqual(Object.keys(promptsJson), topics, 'topic-prompts.json must match canonical order');
  const valDefault = W.validateTopicPrompts206(JSON.stringify(promptsJson));
  assert.strictEqual(valDefault.ok, true, 'Default topic-prompts.json must validate cleanly: ' + JSON.stringify(valDefault.errors));
  assert.strictEqual(valDefault.overridesCount, 0, 'Default topic-prompts.json must have 0 overrides against bundled defaults');
  // Verify build sync check script passes
  execFileSync(process.execPath, [path.join(root, 'scripts/build-production-worker.cjs'), '--check'], { stdio: 'pipe' });
  // Duplicate & similarity check across all 200 texts
  const seenTexts = new Set();
  for (const t of topics) {
    for (const f of ['generate', 'check']) {
      const txt = promptsJson[t][f];
      assert(!seenTexts.has(txt), `Duplicate text found in ${t}.${f}`);
      seenTexts.add(txt);
      assert(!/<|>|\bTODO\b|\bTBD\b|\bplaceholder\b|(?:^|["'„“])\s*(?:Nenne ein|Name a )/i.test(txt), `Forbidden placeholder/example in ${t}.${f}`);
    }
  }
  console.log('OK · 1. 100 canonical topics, 200 unique texts, zero placeholders, worker sync verified');

  // =========================================================================
  // 2. Single topic, two different topics, repeated topic, non-contiguous IDs, swapped responses
  // =========================================================================
  const enabledCfg = { ...W.defaults, version: 1, topicPromptsEnabled: true, topicPrompts: W.DEFAULT_TOPIC_PROMPTS206 };
  const singleBlk = W.buildTopicPromptBlock206(enabledCfg, 'generate', [{ i: 0, topic: 'Chemie' }]);
  assert(singleBlk.includes('[ids: 0] Chemie:'), 'Single topic block missing ID binding');
  assert(!singleBlk.includes('Astronomie:'), 'Foreign topic leaked into single-topic block');

  const mixedEntries = [{ i: 7, topic: 'Chemie' }, { i: 19, topic: 'Astronomie' }, { i: 42, topic: 'Chemie' }];
  const mixedBlk = W.buildTopicPromptBlock206(enabledCfg, 'generate', mixedEntries);
  assert(mixedBlk.includes('[ids: 7, 42] Chemie:'), 'Repeated topic must be deduplicated with non-contiguous IDs');
  assert(mixedBlk.includes('[ids: 19] Astronomie:'), 'Second topic must have its exact non-contiguous ID');
  assert.strictEqual(mixedBlk.split('Chemie:').length - 1, 1, 'Chemie guidance must appear only once');
  assert(!mixedBlk.includes('Fussball:'), 'Unrequested topic leaked into mixed block');

  // Swapped model responses in mixed192 must still bind strictly by integer i -> server-assigned slot topic
  const db2 = createMockDb();
  const env2 = { POOL: db2, DEEPSEEK_API_KEY: 'test-key-secret-never-leak', DEEPSEEK_GENERATION: 'amd-test' };
  const job2 = { id: 10, day: '2026-12-25', kind: 'manual', total: 2, done: 0, errors: 0, untilms: 0, version: 1 };
  const mkPrepared = () => Array.from({ length: 10 }, (_, k) => ({ de: `Antwort${k + 1}`, en: `Answer${k + 1}`, choice_pct: 5 }));
  capturedCalls.length = 0;
  let step2 = 0;
  nextMockResponder = (body) => {
    step2++;
    if (step2 === 1) {
      // Return SWAPPED order: i=1 first, then i=0!
      const slots = JSON.parse(body.messages[1].content).slots;
      return {
        items: [
          { i: 1, de: `Nenne ein typisches Beispiel für ${slots[1].topic}.`, en: `Name a typical example for ${slots[1].topic}.`, rare: 'Selten1', candidates: ['A1'] },
          { i: 0, de: `Nenne ein typisches Beispiel für ${slots[0].topic}.`, en: `Name a typical example for ${slots[0].topic}.`, rare: 'Selten0', candidates: ['A0'] }
        ]
      };
    }
    // Review response in SWAPPED order too
    const items = JSON.parse(body.messages[1].content).items;
    return {
      items: [...items].reverse().map(it => ({
        i: it.i, valid: true, duplicate: false, reason: 'Gut', concept: 'concept ' + it.i,
        dimensions: [90, 90, 90, 90, 90, 90], rate: 90, difficulty: 'normal',
        answers: ['A', 'B', 'C', 'D'], any_count: 1000, prepared: mkPrepared()
      }))
    };
  };
  await W.mixed192(env2, job2, { ...enabledCfg, jobGuard: async () => {} }, 2);
  assert.strictEqual(capturedCalls.length, 2, 'Exactly 2 production calls (1 generate + 1 review), zero extra calls');
  assert.strictEqual(db2.state.questions.length, 2, 'Both questions saved');
  // Check that each saved question's text matches its server-assigned topic!
  for (const q of db2.state.questions) {
    assert(q.de.includes(q.topic), `Swapped response misassigned topic: got ${q.topic} for ${q.de}`);
  }
  console.log('OK · 2. Mixed batches, repeated topics, non-contiguous IDs, and swapped responses verified');

  // =========================================================================
  // 3. Generation, check, recovery, single retry, and mixed ProtoQA case
  // =========================================================================
  const db3 = createMockDb();
  db3.state.proto047.push({
    id: 501, state: 'ready', topic: 'Chemie',
    de: 'Nenne ein bekanntes chemisches Element im Alltag.',
    en: 'Name a familiar chemical element in everyday life.',
    examples: JSON.stringify([['Wasserstoff', 10]])
  });
  db3.cronBudget = { fetch: mockFetch, used: 0 };
  const env3 = { POOL: db3, DEEPSEEK_API_KEY: 'test-key', DEEPSEEK_GENERATION: 'amd-test' };
  const job3 = { id: 20, day: '2026-12-25v20:1', kind: 'daily', total: 2, done: 0, errors: 0, untilms: 0, version: 1 };
  capturedCalls.length = 0;
  let step3 = 0;
  nextMockResponder = (body) => {
    step3++;
    const user = JSON.parse(body.messages[1].content);
    if (step3 === 1) {
      // Generation only for slot 1 (slot 0 is ProtoQA Chemie!)
      assert.strictEqual(user.slots.length, 1, 'ProtoQA slot 0 must not be sent to generation');
      assert.strictEqual(user.slots[0].i, 1);
      return { items: [{ i: 1, de: 'Nenne ein klassisches Beispiel aus dem zweiten Thema.', en: 'Name a classic example from the second topic.', rare: 'Rar1', candidates: ['X'] }] };
    }
    if (step3 === 2) {
      // Batch review: return incomplete report for slot 0 (ProtoQA) to trigger single-item retry!
      assert(body.messages[0].content.includes('[ids: 0] Chemie:'), 'ProtoQA item must receive Chemie check prompt');
      return {
        items: [
          { i: 1, valid: true, duplicate: false, reason: 'OK', concept: 'second topic concept', dimensions: [88, 88, 88, 88, 88, 88], rate: 88, answers: ['A', 'B', 'C', 'D'], any_count: 1000, prepared: mkPrepared() }
          // slot 0 omitted intentionally -> triggers single retry
        ]
      };
    }
    if (step3 === 3) {
      // Single-item retry for slot 0 ONLY -> must include ONLY Chemie check prompt!
      assert.strictEqual(user.items.length, 1);
      assert.strictEqual(user.items[0].i, 0);
      assert(body.messages[0].content.includes('[ids: 0] Chemie:'), 'Single retry must include Chemie check prompt');
      assert(!body.messages[0].content.includes('[ids: 1]'), 'Single retry must not include slot 1 topic prompt');
      return {
        items: [{ i: 0, valid: true, duplicate: false, reason: 'OK', concept: 'everyday chemical element', dimensions: [92, 90, 88, 92, 92, 90], rate: 92, answers: ['Eisen', 'Kupfer', 'Gold', 'Wolfram'], any_count: 1000, prepared: mkPrepared() }]
      };
    }
    throw Error('Unexpected step ' + step3);
  };
  await W.mixed192(env3, job3, { ...enabledCfg, jobGuard: async () => {} }, 2);
  assert.strictEqual(capturedCalls.length, 3, 'Expected 1 generate + 1 review + 1 single retry');

  // Recovery path: must get recovery + generate guidance for topic, then check guidance for review
  const dbRec = createMockDb();
  dbRec.state.questions.push({ id: 77, topic: 'Physik', de: 'Nenne eine physikalische Grösse.', en: 'Name a physical quantity.', state: 'quarantine', review: '{"valid":false,"reason":"zu breit"}', quality: 60 });
  dbRec.state.recovery192.set(77, { q: 77, state: 'scheduled', job: 30 });
  const envRec = { POOL: dbRec, DEEPSEEK_API_KEY: 'test-key', DEEPSEEK_GENERATION: 'amd-test' };
  const jobRec = { id: 30, kind: 'recovery', ref: 77, total: 1, done: 0, errors: 0, untilms: 0, version: 1 };
  capturedCalls.length = 0;
  nextMockResponder = (body, n) => {
    if (n === 1) {
      assert(body.messages[0].content.includes('[ids: 0] Physik:'), 'Recovery must include Physik generate guidance');
      assert(body.messages[0].content.includes(W.DEFAULT_TOPIC_PROMPTS206['Physik'].generate), 'Recovery must use generate editorial guidance');
      return { items: [{ i: 0, de: 'Nenne eine physikalische Einheit aus dem Alltag.', en: 'Name a physical unit from everyday life.', rare: 'Candela', candidates: ['Meter'] }] };
    }
    assert(body.messages[0].content.includes('[ids: 0] Physik:'), 'Recovery review must include Physik check criteria');
    assert(body.messages[0].content.includes(W.DEFAULT_TOPIC_PROMPTS206['Physik'].check), 'Recovery review must use check criteria');
    return { items: [{ i: 0, valid: true, duplicate: false, reason: 'Gut', concept: 'everyday physical unit', dimensions: [90, 90, 90, 90, 90, 90], rate: 90, answers: ['Meter', 'Sekunde', 'Watt', 'Candela'], any_count: 1000, prepared: mkPrepared() }] };
  };
  await W.recover192(envRec, jobRec, { ...enabledCfg, jobGuard: async () => {} }); // step 1: repair
  await W.recover192(envRec, jobRec, { ...enabledCfg, jobGuard: async () => {} }); // step 2: review
  assert.strictEqual(capturedCalls.length, 2, 'Recovery takes exactly 2 calls (repair + review)');
  console.log('OK · 3. Generation, check, recovery, single retry, and mixed ProtoQA verified');

  // =========================================================================
  // 4. Legacy config, Version 0 vs latest, immutable ruleset, disabled toggle, parallel conflict
  // =========================================================================
  const db4 = createMockDb();
  // Insert legacy version 1 (no topicPromptsEnabled / topicRulesetHash)
  db4.state.settings.push({ id: 1, at: 1000, data: JSON.stringify({ daily: 250, generate: 'Legacy Gen', check: 'Legacy Check', thinking: true, min: 80, weekly: 100, hour: 0, temperature: 0.7 }) });
  const c0 = await W.config19(db4, 0);
  assert.strictEqual(c0.version, 0, 'config19(db, 0) MUST return version 0, not latest!');
  assert.strictEqual(c0.topicPromptsEnabled, false);
  assert.strictEqual(c0.legacyTopicMode, true);

  const cLatestLegacy = await W.config19(db4);
  assert.strictEqual(cLatestLegacy.version, 1, 'config19(db) returns latest (V1)');
  assert.strictEqual(cLatestLegacy.legacyTopicMode, true, 'Legacy V1 keeps legacyTopicMode=true');
  assert.strictEqual(cLatestLegacy.topicPromptsEnabled, false, 'Legacy V1 keeps topicPromptsEnabled=false');
  assert.strictEqual(W.buildTopicPromptBlock206(cLatestLegacy, 'generate', [{ i: 0, topic: 'Chemie' }]), '', 'Legacy config adds zero topic text');

  // =========================================================================
  // 5. Admin API: auth rejection, save, reload, conflict (409), invalid/duplicate/oversized/HTML inputs, compare, restore
  // =========================================================================
  const adminPw = 'very-secure-admin-password-123456';
  const sessionToken = 'a'.repeat(64);
  // Compute session hash exactly as admin19 does
  const sidBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(['windillion-session', adminPw, sessionToken])));
  const sid = Array.from(new Uint8Array(sidBuf), b => b.toString(16).padStart(2, '0')).join('');
  db4.state.admin_auth.set(sid, { k: sid, n: 0, expires: Date.now() + 600000 });
  const env4 = { POOL: db4, ADMIN_PASSWORD: adminPw, DEEPSEEK_API_KEY: 'sk-super-secret-value' };

  async function callAdmin(body, authed = true) {
    const headers = { 'Origin': 'https://admin.example.test', 'X-Windillion': 'admin', 'Content-Type': 'application/json' };
    if (authed) headers['Cookie'] = '__Host-w19=' + sessionToken;
    const req = new Request('https://admin.example.test/admin/', { method: 'POST', headers, body: JSON.stringify(body) });
    return W.admin19(req, env4, new URL('https://admin.example.test/admin/'));
  }

  // Unauthorized rejected
  const unauthRes = await callAdmin({ op: 'versions' }, false);
  assert.strictEqual(unauthRes.status, 401, 'Unauthorized admin API request must be rejected with 401');

  // Duplicate JSON key BEFORE JSON.parse rejected
  const dupRaw = '{"Chemie":{"generate":"A","check":"B","check":"C"}}';
  const dupRes = await callAdmin({ op: 'validateTopicPrompts', raw: dupRaw });
  assert.strictEqual(dupRes.status, 400);
  const dupJson = await dupRes.json();
  assert.strictEqual(dupJson.ok, false);
  assert(dupJson.errors.some(e => e.topic === 'Chemie' && e.field === 'check' && /Doppelter/.test(e.reason)), 'Must detect duplicate nested JSON key');

  const dupTopRaw = '{"Chemie":{"generate":"A","check":"B"},"Chemie":{"generate":"C","check":"D"}}';
  const dupTopRes = await callAdmin({ op: 'validateTopicPrompts', raw: dupTopRaw });
  const dupTopJson = await dupTopRes.json();
  assert(dupTopJson.errors.some(e => e.topic === 'Chemie' && e.field === '*' && /Doppelter/.test(e.reason)), 'Must detect duplicate top-level topic key');

  // Oversized payload rejected
  const bigRaw = '{"Chemie":{"generate":"' + 'x'.repeat(600000) + '","check":"ok"}}';
  const bigRes = await callAdmin({ op: 'validateTopicPrompts', raw: bigRaw });
  assert.strictEqual(bigRes.status, 400);

  // Empty & too-long & unknown topic rejected
  const badTopics = JSON.parse(JSON.stringify(promptsJson));
  badTopics['Chemie'].generate = '   ';
  badTopics['Physik'].check = 'a'.repeat(2005);
  badTopics['FakeTopic'] = { generate: 'x', check: 'y' };
  const badRes = await callAdmin({ op: 'validateTopicPrompts', topicPrompts: badTopics });
  assert.strictEqual(badRes.status, 400);
  const badBody = await badRes.json();
  assert(badBody.errors.some(e => e.topic === 'Chemie' && e.field === 'generate'));
  assert(badBody.errors.some(e => e.topic === 'Physik' && e.field === 'check'));
  assert(badBody.errors.some(e => e.topic === 'FakeTopic'));

  // Save V2 with customized Chemie prompt + HTML-like text stored safely as plain text
  const customPrompts = JSON.parse(JSON.stringify(promptsJson));
  customPrompts['Chemie'].generate = 'Custom chemistry guidance with <script>alert(1)</script> safe text and clear substance separation.';
  const saveV2Res = await callAdmin({
    op: 'settings',
    baseVersion: 1,
    data: { daily: 300, topicPromptsEnabled: true, generate: W.defaults.generate, check: W.defaults.check, recovery: W.defaults.recovery, thinking: true },
    topicPrompts: customPrompts
  });
  assert.strictEqual(saveV2Res.status, 200);
  const saveV2 = await saveV2Res.json();
  assert.strictEqual(saveV2.version, 2);
  assert.strictEqual(saveV2.topicOverridesCount, 1);

  // Parallel edit conflict (stale baseVersion=1 now that V2 exists) -> 409!
  const conflictRes = await callAdmin({
    op: 'settings',
    baseVersion: 1,
    data: { daily: 400, topicPromptsEnabled: true, generate: W.defaults.generate, check: W.defaults.check, recovery: W.defaults.recovery, thinking: true },
    topicPrompts: customPrompts
  });
  assert.strictEqual(conflictRes.status, 409, 'Parallel edit with stale baseVersion must return 409');

  // Version list must NOT embed 200 texts
  const verList = await (await callAdmin({ op: 'versions' })).json();
  assert(verList.every(v => v.data.length < 6000), 'versions list must stay compact without 200 inline texts');

  // Compare V1 vs V2
  const cmp = await (await callAdmin({ op: 'compareVersions', from: 1, to: 2 })).json();
  assert(cmp.globalDiff.some(d => d.field === 'topicPromptsEnabled' && d.from === false && d.to === true));
  assert(cmp.topicDiff.length === 200, 'V1 (legacy null) vs V2 (200 texts) shows 200 topic field diffs');

  // Save V3 with topicPromptsEnabled=false -> paused job on V2 still gets V2's immutable topicPrompts!
  const saveV3 = await (await callAdmin({
    op: 'settings', baseVersion: 2,
    data: { topicPromptsEnabled: false },
    topicPrompts: promptsJson
  })).json();
  assert.strictEqual(saveV3.version, 3);
  const loadedV2 = await W.config19(db4, 2);
  const loadedV3 = await W.config19(db4, 3);
  assert.strictEqual(loadedV2.topicPromptsEnabled, true);
  assert(loadedV2.topicPrompts['Chemie'].generate.includes('Custom chemistry guidance'), 'V2 immutable ruleset preserved after V3 saved');
  assert.strictEqual(loadedV3.topicPromptsEnabled, false);
  assert.strictEqual(W.buildTopicPromptBlock206(loadedV3, 'generate', [{ i: 0, topic: 'Chemie' }]), '', 'Disabled toggle suppresses topic block');
  console.log('OK · 4 & 5. Versioning, Version 0, immutability, 409 conflict, validation & auth verified');

  // =========================================================================
  // 6. Preview matches exact ask19 messages + zero secrets leaked
  // =========================================================================
  for (const mode of ['generate', 'check', 'recovery']) {
    const prevRes = await callAdmin({ op: 'previewPrompt', mode, topic: 'Chemie', version: 2 });
    assert.strictEqual(prevRes.status, 200);
    const prev = await prevRes.json();
    // Reproduce exact runtime config & call ask19 against mockFetch
    const cfg = await W.apply195(db4, await W.config19(db4, 2));
    const scopeAdd = cfg.topicPromptsEnabled === true ? '' : W.scope1923;
    const rt = { ...cfg, generate: cfg.generate + scopeAdd, check: cfg.check + scopeAdd };
    const sampleData = JSON.parse(prev.user);
    const composed = W.composeProductionPrompt206(rt, mode, [{ i: 0, topic: 'Chemie' }], sampleData, mode === 'recovery' ? 'recover' : 'mixed');
    capturedCalls.length = 0;
    nextMockResponder = () => ({ items: [{ i: 0 }] });
    await W.ask19({ POOL: db4, DEEPSEEK_API_KEY: 'sk-super-secret-value', DEEPSEEK_GENERATION: 'amd-test' }, rt, composed.system, composed.data, mode === 'check');
    assert.strictEqual(prev.system, capturedCalls[0].messages[0].content, `Preview system message must equal ask19 system message (${mode})`);
    assert.strictEqual(prev.user, capturedCalls[0].messages[1].content, `Preview user message must equal ask19 user message (${mode})`);
    if (mode === 'generate') {
      assert(!prev.system.includes('Kanton Zürich') && !prev.system.includes('Dinosaurier'), 'Redundant legacy topic hints must not appear when topicPromptsEnabled=true');
    }
    assert(!prev.system.includes('sk-super-secret-value') && !prev.system.includes(adminPw), 'No secrets in preview');
  }
  assert(!W.adminHTML.includes('sk-super-secret-value') && !W.adminHTML.includes(adminPw), 'No secrets in adminHTML');
  console.log('OK · 6. Preview vs ask19 byte-for-byte equality & zero secret leakage verified');

  // =========================================================================
  // 7. Automatic NVIDIA model fallback chain on HTTP 404 + per-model cooldown
  // =========================================================================
  const fbModelsCalled = [];
  const fbFetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    fbModelsCalled.push(body.model);
    if (body.model === 'minimaxai/minimax-m3.1-flash') {
      return new Response(JSON.stringify({ status: 404, detail: "Function '8c5526a6': Not found for account" }), { status: 404 });
    }
    return new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ items: [{ i: 0 }] }) } }], usage: { total_tokens: 42 } }), { status: 200 });
  };
  const Wfb = loadWorker(fbFetch);
  const dbFb = createMockDb();
  const cfgFb = { ...Wfb.defaults, version: 1 };
  const items1 = await Wfb.ask19({ POOL: dbFb, NVIDIA_API_KEY: 'nvapi-test' }, cfgFb, 'sys', { slots: [{ i: 0 }] }, false);
  assert.strictEqual(items1.length, 1);
  assert.deepStrictEqual(fbModelsCalled, ['minimaxai/minimax-m3.1-flash', 'z-ai/glm-5.3-flash'], 'Must fall back immediately from 404 primary to glm-5.3-flash');
  assert.strictEqual(cfgFb.lastModel047, 'z-ai/glm-5.3-flash');
  // Second call skips cooled-down 404 model directly!
  fbModelsCalled.length = 0;
  await Wfb.ask19({ POOL: dbFb, NVIDIA_API_KEY: 'nvapi-test' }, cfgFb, 'sys', { slots: [{ i: 0 }] }, false);
  assert.deepStrictEqual(fbModelsCalled, ['z-ai/glm-5.3-flash'], 'Cooled-down 404 primary must be skipped on subsequent call');
  console.log('OK · 7. Automatic NVIDIA model fallback on HTTP 404 + cooldown verified');

  // 7b. Dual-provider AMD DeepSeek parallel preference + mutual fallback to NVIDIA
  const dsCalls = [];
  let failDs = false;
  const dsFetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    dsCalls.push({ url, model: body.model });
    if (String(url).includes('amd.com.cn') && failDs) return new Response('rate limit', { status: 429 });
    return new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ items: [{ i: 0 }] }) } }], usage: { total_tokens: 18 } }), { status: 200 });
  };
  const Wds = loadWorker(dsFetch);
  const dbDs = createMockDb();
  const dualEnv = { POOL: dbDs, NVIDIA_API_KEY: 'nvapi-test', DEEPSEEK_API_KEY: 'sk-amd-test', DEEPSEEK_GENERATION: 'amd-test' };
  await Wds.ask19(dualEnv, { ...Wds.defaults, version: 1, preferProvider: 'deepseek' }, 'sys', { slots: [{ i: 0 }] }, false);
  assert.strictEqual(dsCalls.length, 1);
  assert(dsCalls[0].url.includes('amd.com.cn') && dsCalls[0].model === 'DeepSeek-V4.1-Flash', 'preferProvider=deepseek must call AMD DeepSeek first');
  dsCalls.length = 0; failDs = true;
  await Wds.ask19(dualEnv, { ...Wds.defaults, version: 1, preferProvider: 'deepseek' }, 'sys', { slots: [{ i: 0 }] }, false);
  assert.strictEqual(dsCalls.length, 2, 'Failed DeepSeek call must fall back to NVIDIA');
  assert(dsCalls[0].url.includes('amd.com.cn') && dsCalls[1].url.includes('nvidia.com'), 'Fallback order must be AMD -> NVIDIA');

  // 7c. ai-worker.js gemini-decision-2 default thresholds (rejectMax=0.50, acceptMin=0.80)
  const aiSrc = fs.readFileSync(path.join(__dirname, 'ai-worker.js'), 'utf8');
  const aiCtx = vm.createContext({
    console, URL, URLSearchParams, Response, Request, Headers, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, fetch: async () => new Response('{}', { status: 200 }), AbortSignal, setTimeout, clearTimeout,
    Date, Math, JSON, Object, Array, Map, Set, Number, String, Boolean, Error, SyntaxError, RegExp, Promise, Uint8Array, Intl, btoa, atob
  });
  vm.runInContext(aiSrc.replace(/\bexport default\s*\{/, 'const __aiw={') + '\n;globalThis.__AI={geminiDecisionConfig0415,decisionRarityEstimate0415,rarityScore,combineDecision4D0416,extractDecision4D0416,GEMINI_DECISION_4D_QUESTIONS0416,geminiDecisionPrecheck0415};', aiCtx);
  const decCfg = aiCtx.__AI.geminiDecisionConfig0415({ GEMINI_API_KEY: 'gm-test' });
  assert.strictEqual(decCfg.rejectMax, 0.30, 'Default rejectMax must be 0.30');
  assert.strictEqual(decCfg.acceptMin, 0.80, 'Default acceptMin must be 0.80');
  const fakeReq = { user: { lang: 'de', category: 'Test', answer: 'X' } };
  const fakeSrc = { provider: 'Gemini', model: 'gemini-decision-2' };
  const validSteps = new Set([5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  for (let s = 1.5; s <= 9.0; s += 0.25) {
    const r = aiCtx.__AI.decisionRarityEstimate0415(fakeReq, { type: 'score', score: s }, fakeSrc);
    assert(validSteps.has(r.score), `Score ${r.score} for raw=${s} must be in 5,10,20..100`);
  }
  assert.strictEqual(aiCtx.__AI.decisionRarityEstimate0415(fakeReq, { type: 'score', score: 2.1 }, fakeSrc).score, 5);
  assert.strictEqual(aiCtx.__AI.decisionRarityEstimate0415(fakeReq, { type: 'score', score: 8.85 }, fakeSrc).score, 100);
  // Check strict 97.5 -> 100 boundary: freq=0.015 gives raw ~96.6 -> 90; freq=0.01 gives raw=100 -> 100.
  assert.strictEqual(aiCtx.__AI.rarityScore(0.015), 90, 'raw ~96.6 must round to 90, not 100');
  assert.strictEqual(aiCtx.__AI.rarityScore(0.01), 100, 'raw >= 97.5 must round to 100');

  // 7d. 4-Dimension rarity formula, bounds, smoothness, fallback, prompt hygiene & logging guard
  const { combineDecision4D0416, extractDecision4D0416, GEMINI_DECISION_4D_QUESTIONS0416 } = aiCtx.__AI;
  // Easy question + 10/10 exotic stays exactly 10 (simple question never pulls exotics down)
  const exoticEasyQ = combineDecision4D0416({ topic_familiarity: 1, answer_familiarity: 10, retrieval_difficulty: 10, answer_competition: 10 });
  assert.strictEqual(exoticEasyQ.ans_rarity, 10);
  assert.strictEqual(exoticEasyQ.raw_score, 10);
  // Easy question + mid answer stays equal to ans_rarity
  const midEasyQ = combineDecision4D0416({ topic_familiarity: 1, answer_familiarity: 6, retrieval_difficulty: 8, answer_competition: 7 });
  assert(Math.abs(midEasyQ.ans_rarity - (0.20 * 6 + 0.50 * 8 + 0.30 * 7)) < 1e-9);
  assert(Math.abs(midEasyQ.raw_score - midEasyQ.ans_rarity) < 1e-9);
  // Hard question lifts floor smoothly without kink: tf=10, ans=(1,1,1) -> 1 + 0.38 * 9 = 4.42
  const commonHardQ = combineDecision4D0416({ topic_familiarity: 10, answer_familiarity: 1, retrieval_difficulty: 1, answer_competition: 1 });
  assert(Math.abs(commonHardQ.raw_score - 4.42) < 1e-9, `Expected 4.42, got ${commonHardQ.raw_score}`);
  // Smooth monotonic lift in topic_familiarity (constant step per +1 tf for fixed answerRarity)
  const diffs = [];
  for (let tf = 1; tf <= 10; tf++) {
    const cur = combineDecision4D0416({ topic_familiarity: tf, answer_familiarity: 3, retrieval_difficulty: 4, answer_competition: 5 });
    assert(cur.raw_score >= 1 && cur.raw_score <= 10, 'raw_score must stay in [1, 10]');
    if (tf > 1) {
      const prev = combineDecision4D0416({ topic_familiarity: tf - 1, answer_familiarity: 3, retrieval_difficulty: 4, answer_competition: 5 });
      diffs.push(cur.raw_score - prev.raw_score);
      assert(cur.raw_score >= prev.raw_score, 'raw_score must be non-decreasing in topic_familiarity');
    }
  }
  for (let i = 1; i < diffs.length; i++) {
    assert(Math.abs(diffs[i] - diffs[0]) < 1e-9, 'topic_familiarity lift must be linear/smooth without kink');
  }
  // Clamping out-of-range inputs into [1, 10] and mapping to valid 5,10,20..100 steps
  const loClamp = combineDecision4D0416({ topic_familiarity: -5, answer_familiarity: 0, retrieval_difficulty: 0, answer_competition: -2 });
  const hiClamp = combineDecision4D0416({ topic_familiarity: 20, answer_familiarity: 15, retrieval_difficulty: 12, answer_competition: 11 });
  assert.strictEqual(loClamp.raw_score, 1);
  assert.strictEqual(hiClamp.raw_score, 10);
  for (const tf of [1, 5, 10]) {
    for (const rd of [1, 3, 5, 7, 9, 10]) {
      const est = aiCtx.__AI.decisionRarityEstimate0415(fakeReq, {
        topic_familiarity: { type: 'score', score: tf },
        answer_familiarity: { type: 'score', score: rd },
        retrieval_difficulty: { type: 'score', score: rd },
        answer_competition: { type: 'score', score: rd }
      }, fakeSrc);
      assert(est && validSteps.has(est.score), `4D estimate score must be in 5,10,20..100 (got ${est?.score})`);
    }
  }
  // Missing dimension fallback: falls back to rarity_level if present, else null (no crash)
  assert.strictEqual(extractDecision4D0416({ topic_familiarity: { type: 'score', score: 5 }, answer_familiarity: { type: 'score', score: 5 } }), null);
  assert.strictEqual(aiCtx.__AI.decisionRarityEstimate0415(fakeReq, { topic_familiarity: { type: 'score', score: 5 } }, fakeSrc), null);
  const fb = extractDecision4D0416({ topic_familiarity: { type: 'score', score: 5 }, rarity_level: { type: 'score', score: 6.4 } });
  assert.strictEqual(fb.raw_score, 6.4);
  assert.strictEqual(fb.topic_f, null);
  // Prompt hygiene: 4 keys, 10 criteria each, none of the concrete test cases leaked into prompts
  const dimKeys = Object.keys(GEMINI_DECISION_4D_QUESTIONS0416);
  assert.deepStrictEqual(dimKeys, ['topic_familiarity', 'answer_familiarity', 'retrieval_difficulty', 'answer_competition']);
  const promptText = JSON.stringify(GEMINI_DECISION_4D_QUESTIONS0416).toLowerCase();
  for (const k of dimKeys) {
    assert.strictEqual(GEMINI_DECISION_4D_QUESTIONS0416[k].type, 'score');
    assert.strictEqual(GEMINI_DECISION_4D_QUESTIONS0416[k].criteria.length, 10, `${k} must have 10 criteria`);
  }
  for (const forbidden of ['huxley', 'papua', 'tic tac', 'james cook', 'kolumbus', 'columbus', 'gabbro', 'schmuckkitta', 'lederschildkr', 'leatherback']) {
    assert(!promptText.includes(forbidden), `Forbidden test case "${forbidden}" must not appear in 4D prompts`);
  }
  // Single request + reject does NOT log + accept logs 4D columns and points
  const curveInserts = [];
  let decFetchCalls = 0, lastDecBody = null, mockNoul = 0.12;
  const aiCtx2 = vm.createContext({
    console, URL, URLSearchParams, Response, Request, Headers, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, AbortSignal, setTimeout, clearTimeout,
    Date, Math, JSON, Object, Array, Map, Set, Number, String, Boolean, Error, SyntaxError, RegExp, Promise, Uint8Array, Intl, btoa, atob,
    fetch: async (_url, init) => {
      decFetchCalls++;
      lastDecBody = JSON.parse(init.body);
      return new Response(JSON.stringify({
        answers: {
          is_valid: { type: 'noul', noul: mockNoul },
          topic_familiarity: { type: 'score', score: 4.5 },
          answer_familiarity: { type: 'score', score: 6.0 },
          retrieval_difficulty: { type: 'score', score: 7.5 },
          answer_competition: { type: 'score', score: 8.0 }
        }
      }), { status: 200 });
    }
  });
  vm.runInContext(aiSrc.replace(/\bexport default\s*\{/, 'const __aiw={') + '\n;globalThis.__AI={geminiDecisionPrecheck0415};', aiCtx2);
  const waitTasks = [];
  const mockPool = {
    prepare: sql => ({
      bind: (...args) => ({
        run: async () => { if (/^INSERT INTO decisionCurve206/i.test(sql)) curveInserts.push(args); return { meta: { changes: 1 } }; },
        first: async () => null,
        all: async () => ({ results: [] })
      })
    })
  };
  const preEnv = { GEMINI_API_KEY: 'gm-test', POOL: mockPool, knowledgeCtx04: { waitUntil: p => waitTasks.push(p) } };
  const rejRes = await aiCtx2.__AI.geminiDecisionPrecheck0415(fakeReq, preEnv, { category: 'Test', lang: 'de', answer: 'Wrong' }, true);
  await Promise.all(waitTasks);
  assert.strictEqual(decFetchCalls, 1, 'Solo precheck must use exactly 1 decision-2 request');
  assert.deepStrictEqual(Object.keys(lastDecBody.questions).sort(), ['answer_competition', 'answer_familiarity', 'is_valid', 'retrieval_difficulty', 'topic_familiarity']);
  assert.strictEqual(rejRes.decisionCheck.verdict, 'reject');
  assert.strictEqual(curveInserts.length, 0, 'Rejected answer (pValid <= rejectMax) must not be logged');
  mockNoul = 0.94;
  const accRes = await aiCtx2.__AI.geminiDecisionPrecheck0415(fakeReq, preEnv, { category: 'Test', lang: 'de', answer: 'Good' }, true);
  await Promise.all(waitTasks);
  assert.strictEqual(decFetchCalls, 2);
  assert.strictEqual(accRes.decisionCheck.verdict, 'accept');
  assert.strictEqual(curveInserts.length, 1, 'Accepted answer must be logged once');
  assert.strictEqual(curveInserts[0][4], 4.5, 'Logged topic_f');
  assert.strictEqual(curveInserts[0][5], 6, 'Logged ans_f');
  assert.strictEqual(curveInserts[0][6], 7.5, 'Logged ret_d');
  assert.strictEqual(curveInserts[0][7], 8, 'Logged comp');
  assert.strictEqual(curveInserts[0][9], accRes.rarityEstimate.score, 'Logged points must match game score');
  console.log('OK · 7b/7c/7d. Dual AMD DeepSeek routing, 4D decision-2 formula/prompts/logging & 5/10/20..100 steps verified');

  // =========================================================================
  // 8. Prompt size before vs after measurement on representative local batches
  // =========================================================================
  const legacyCfg = { ...W.defaults, version: 0, topicPromptsEnabled: false, topicPrompts: null };
  const newCfg = { ...W.defaults, version: 2, topicPromptsEnabled: true, topicPrompts: W.DEFAULT_TOPIC_PROMPTS206 };
  const measure = (label, mode, entries, variant) => {
    const before = W.composeProductionPrompt206(legacyCfg, mode, entries, {}, variant).messages[0].content;
    const after = W.composeProductionPrompt206(newCfg, mode, entries, {}, variant).messages[0].content;
    const diffChars = after.length - before.length;
    const estTokens = Math.round(diffChars / 4);
    console.log(`  Prompt-Umfang [${label}]: vorher ${before.length} Z. -> nachher ${after.length} Z. (+${diffChars} Z., ~+${estTokens} Tokens [Schätzung])`);
  };
  console.log('--- Vorher-nachher-Vergleich des Promptumfangs (lokale Testpakete; Qualitätsgewinn nicht ohne echte Stichprobe belegt) ---');
  measure('Generate · 1 Thema', 'generate', [{ i: 0, topic: 'Chemie' }], 'mixed');
  measure('Generate · 2 Themen', 'generate', [{ i: 0, topic: 'Chemie' }, { i: 1, topic: 'Astronomie' }], 'mixed');
  measure('Generate · 5 Themen', 'generate', [{ i: 0, topic: 'Chemie' }, { i: 1, topic: 'Astronomie' }, { i: 2, topic: 'Schweiz' }, { i: 3, topic: 'Afrika' }, { i: 4, topic: 'Physik' }], 'mixed');
  measure('Check · 5 Themen', 'check', [{ i: 0, topic: 'Chemie' }, { i: 1, topic: 'Astronomie' }, { i: 2, topic: 'Schweiz' }, { i: 3, topic: 'Afrika' }, { i: 4, topic: 'Physik' }], 'mixed');
  measure('Recovery · 1 Thema', 'recovery', [{ i: 0, topic: 'Physik' }], 'recover');

  console.log('ALL ACCEPTANCE TESTS PASSED.');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

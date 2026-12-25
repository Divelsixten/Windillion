#!/usr/bin/env node
'use strict';

// High-throughput question generator for GitHub Actions or local CLI.
// Reuses production-worker.js directly (same prompts, validation, cache, Turso schema, NVIDIA+AMD fallback)
// without Cloudflare's 50-subrequest / 1-minute cron bottleneck and without touching Gemini API.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadProductionWorker(customFetch) {
  const src = fs.readFileSync(path.join(ROOT, 'production-worker.js'), 'utf8');
  const ctx = vm.createContext({
    console, URL, URLSearchParams, Response, Request, Headers, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, fetch: customFetch || globalThis.fetch, AbortSignal,
    setTimeout, clearTimeout, Date, Math, JSON, Object, Array, Map, Set, Number, String,
    Boolean, Error, SyntaxError, RegExp, Promise, Uint8Array, Intl, btoa, atob, WeakMap
  });
  const exportsList = [
    'Turso205', 'productionEnv205', 'migrationState205', 'config19', 'apply195',
    'productionBudget206', 'flushUsage205', 'nightSource047', 'work19', 'finish191',
    'errorWrites1923', 'query', 'rows', 'migrated1910', 'ready191', 'ready192',
    'ready193', 'ready20', 'schedulerReady1923', 'init193', 'defaults'
  ];
  vm.runInContext(
    src.replace(/\bexport default\s*\{/, 'const __workerExport={') +
      `\n;globalThis.__PW={${exportsList.join(',')}};`,
    ctx
  );
  return ctx.__PW;
}

function parseArgs(argv) {
  const get = (flag, envKey, def) => {
    const idx = argv.indexOf(flag);
    if (idx !== -1 && argv[idx + 1] != null) return argv[idx + 1];
    if (process.env[envKey] != null && process.env[envKey] !== '') return process.env[envKey];
    return def;
  };
  const clamp = (v, def, lo, hi) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
  };
  return {
    count: clamp(get('--count', 'BULK_COUNT', 200), 200, 1, 5000),
    concurrency: clamp(get('--concurrency', 'BULK_CONCURRENCY', 4), 4, 1, 8),
    batchSize: clamp(get('--batch', 'BULK_BATCH_SIZE', 5), 5, 1, 5),
    dryRun: argv.includes('--dry-run') || process.env.BULK_DRY_RUN === '1',
    selfTest: argv.includes('--self-test')
  };
}

async function runBulk(opts, envInput, customFetch) {
  const W = loadProductionWorker(customFetch);
  const cleanSecret = v => String(v || '').replace(/[\s\u200b-\u200d\u2028\u2029\ufeff]+/g, '');
  const baseEnv = {
    TURSO_DATABASE_URL: cleanSecret(envInput.TURSO_DATABASE_URL),
    TURSO_AUTH_TOKEN: cleanSecret(envInput.TURSO_AUTH_TOKEN),
    NVIDIA_API_KEY: cleanSecret(envInput.NVIDIA_API_KEY),
    DEEPSEEK_API_KEY: cleanSecret(envInput.DEEPSEEK_API_KEY),
    DEEPSEEK_GENERATION: envInput.DEEPSEEK_GENERATION || (cleanSecret(envInput.DEEPSEEK_API_KEY) ? 'amd-test' : 'off'),
    DEEPSEEK_MODE: envInput.DEEPSEEK_MODE || (cleanSecret(envInput.DEEPSEEK_API_KEY) ? 'enabled' : 'off'),
    NVIDIA_PRODUCTION_RPM: envInput.NVIDIA_PRODUCTION_RPM || '35',
    KNOWLEDGE_LOOKUP: envInput.KNOWLEDGE_LOOKUP || 'off'
  };

  const providers = W.nightSource047(baseEnv);
  if (!providers.nvidia && !providers.deepseek) {
    throw Error('Kein KI-Anbieter konfiguriert (NVIDIA_API_KEY oder DEEPSEEK_API_KEY erforderlich).');
  }
  const env = W.productionEnv205(baseEnv);
  const db = env.POOL;
  const migration = await W.migrationState205(db);
  if (migration.phase !== 'ready') {
    throw Error(`Turso-Migration noch nicht abgeschlossen (phase=${migration.phase}).`);
  }
  W.migrated1910.add(db);
  W.ready191.set(db, Promise.resolve());
  W.ready192.set(db, Promise.resolve());
  W.ready193.set(db, true);
  W.ready20.set(db, Promise.resolve());
  W.schedulerReady1923.set(db, Promise.resolve());
  await W.init193(db);

  const rawCfg = await W.config19(db);
  const cfg = await W.apply195(db, rawCfg);
  const budget = await W.productionBudget206(db, rawCfg);
  if (!budget.allowed) {
    throw Error(`Turso-Monatsbudget blockiert Produktion: ${budget.reason}`);
  }

  const hasDual = providers.nvidia && providers.deepseek;
  const batchSizes = [];
  for (let rem = opts.count; rem > 0; rem -= opts.batchSize) {
    batchSizes.push(Math.min(opts.batchSize, rem));
  }

  console.log(
    `[bulk-produce] Start: ${opts.count} Slots (${batchSizes.length} Pakete à ≤${opts.batchSize}), ` +
    `Parallelität=${opts.concurrency}, Anbieter=${[providers.nvidia && 'NVIDIA', providers.deepseek && 'AMD-DeepSeek'].filter(Boolean).join(' + ')}, ` +
    `Config=V${cfg.version} (Themenprompts=${cfg.topicPromptsEnabled ? 'AN' : 'AUS'}, Thinking=${cfg.thinking ? 'AN' : 'AUS'})`
  );
  if (opts.dryRun) {
    console.log('[bulk-produce] Dry-Run beendet – keine DB-Änderungen.');
    return { created: 0, completed: 0, failed: 0 };
  }

  const leaseMs = 900000;
  const now = Date.now();
  const insertResults = await db.batch(
    batchSizes.map(sz =>
      W.query(
        db,
        "INSERT INTO jobs(kind,total,ref,version,untilms) VALUES('manual',?,NULL,?,?) RETURNING *",
        sz,
        cfg.version,
        now + leaseMs
      )
    )
  );
  const queue = insertResults.map(r => r.results?.[0]).filter(Boolean);
  if (!queue.length) throw Error('Konnte keine Produktionsaufträge anlegen.');

  let stopping = false;
  const onSig = () => {
    if (!stopping) {
      stopping = true;
      console.warn('[bulk-produce] Stoppsignal empfangen – laufende Pakete werden sauber beendet …');
    }
  };
  process.on('SIGINT', onSig);
  process.on('SIGTERM', onSig);

  const startedAt = Date.now();
  let nextIdx = 0;
  let completedJobs = 0;
  let failedJobs = 0;
  let completedSlots = 0;
  const activeJobs = new Set(queue);

  async function workerLoop(lane) {
    while (!stopping) {
      const idx = nextIdx++;
      if (idx >= queue.length) return;
      const job = queue[idx];
      const preferProvider = hasDual ? (lane % 2 === 1 ? 'deepseek' : 'nvidia') : undefined;
      try {
        // Refresh lease before starting so long runs never expire mid-batch.
        const freshUntil = Date.now() + leaseMs;
        await W.query(db, 'UPDATE jobs SET untilms=? WHERE id=? AND untilms=?', freshUntil, job.id, job.untilms).run();
        job.untilms = freshUntil;

        const step = await W.work19(env, job, { ...cfg, preApplied20: true, preferProvider });
        if (step === 0) {
          await W.query(db, 'UPDATE jobs SET untilms=0,errors=0 WHERE id=? AND untilms=?', job.id, job.untilms).run();
        } else if (step !== null) {
          await W.finish191(db, job, step).run();
        }
        activeJobs.delete(job);
        completedJobs++;
        completedSlots += job.total;
        const mins = Math.max(0.01, (Date.now() - startedAt) / 60000);
        console.log(
          `[lane ${lane + 1}] Job #${job.id} fertig (${job.total} Slots, ${preferProvider || 'auto'}) · ` +
          `Fortschritt ${completedJobs}/${queue.length} (~${Math.round(completedSlots / mins)} Slots/Min.)`
        );
      } catch (err) {
        failedJobs++;
        console.warn(`[lane ${lane + 1}] Job #${job.id} Fehler: ${String(err?.message || err).slice(0, 220)}`);
        try {
          await db.batch(W.errorWrites1923(db, job, err));
        } catch {}
        activeJobs.delete(job);
        if (err?.status === 429) {
          const wait = Math.min(30000, Math.max(3000, Number(err.wait) || 10000));
          await new Promise(r => setTimeout(r, wait));
        }
      }
      if (completedJobs % 4 === 0) {
        try {
          await W.flushUsage205(db);
          const b = await W.productionBudget206(db, rawCfg);
          if (!b.allowed) {
            console.warn(`[bulk-produce] Turso-Budget erreicht (${b.reason}) – stoppe sauber.`);
            stopping = true;
          }
        } catch {}
      }
    }
  }

  try {
    const laneCount = Math.min(opts.concurrency, queue.length);
    await Promise.all(Array.from({ length: laneCount }, (_, i) => workerLoop(i)));
  } finally {
    process.off('SIGINT', onSig);
    process.off('SIGTERM', onSig);
    // Release any untouched jobs so Cloudflare cron or Admin can pick them up or cancel them.
    if (activeJobs.size) {
      try {
        await db.batch(
          [...activeJobs].map(j => W.query(db, 'UPDATE jobs SET untilms=0 WHERE id=? AND untilms=? AND done<total', j.id, j.untilms))
        );
      } catch {}
    }
    try { await W.flushUsage205(db); } catch {}
  }

  const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
  console.log(
    `[bulk-produce] Fertig in ${elapsedSec}s: ${completedJobs}/${queue.length} Pakete OK (${completedSlots} Slots), ${failedJobs} Fehler.`
  );
  return { created: queue.length, completed: completedJobs, failed: failedJobs };
}

async function runSelfTest() {
  const assert = require('assert');
  let jobId = 100;
  const calledProviders = new Set();
  const mockFetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/v2/pipeline')) {
      const body = JSON.parse(init.body);
      const makeRes = (sql, args = []) => {
        const s = sql.replace(/\s+/g, ' ').trim();
        const wrap = (cols, rows) => ({
          type: 'ok',
          response: {
            type: 'execute',
            result: {
              cols: cols.map(name => ({ name })),
              rows: rows.map(r => r.map(v => v == null ? { type: 'null' } : typeof v === 'number' ? { type: 'integer', value: String(v) } : { type: 'text', value: String(v) })),
              affected_row_count: 1,
              stats: { rows_read: 1, rows_written: 1 }
            }
          }
        });
        if (/FROM migration205/i.test(s)) return wrap(['state'], [['{"phase":"ready"}']]);
        if (/FROM usage205/i.test(s)) return wrap(['reads', 'writes', 'calls', 'unknown'], [[0, 0, 0, 0]]);
        if (/FROM settings ORDER BY id DESC LIMIT 1/i.test(s)) return wrap(['id', 'at', 'data'], [[1, Date.now(), JSON.stringify({ daily: 500, min: 80, answerCount: 10, thinking: false })]]);
        if (/INSERT INTO jobs\(/i.test(s)) {
          const id = ++jobId;
          return wrap(['id', 'kind', 'total', 'done', 'errors', 'untilms', 'version'], [[id, 'manual', Number(args[0]?.value || 2), 0, 0, Number(args[2]?.value || Date.now() + 60000), 1]]);
        }
        if (/SELECT 1 WHERE EXISTS/i.test(s) || /INSERT INTO nvrequests1923/i.test(s)) return wrap(['1'], [[1]]);
        if (/SELECT count\(\*\) n FROM/i.test(s)) return wrap(['n'], [[0]]);
        return wrap([], []);
      };
      const results = body.requests.map(req => {
        if (req.type === 'close') return { type: 'ok', response: { type: 'close' } };
        if (req.type === 'execute') return makeRes(req.stmt.sql, req.stmt.args);
        if (req.type === 'batch') {
          const step_results = req.batch.steps.map(st => makeRes(st.stmt.sql, st.stmt.args).response.result);
          return { type: 'ok', response: { type: 'batch', result: { step_results, step_errors: step_results.map(() => null) } } };
        }
        return { type: 'ok', response: {} };
      });
      return new Response(JSON.stringify({ results }), { status: 200 });
    }
    if (u.includes('amd.com.cn')) calledProviders.add('deepseek');
    if (u.includes('nvidia.com')) calledProviders.add('nvidia');
    const reqBody = JSON.parse(init.body);
    const userPayload = JSON.parse(reqBody.messages[1].content);
    const isCheck = Array.isArray(userPayload.items);
    const items = isCheck
      ? userPayload.items.map(it => ({
          i: it.i, valid: true, duplicate: false, rate: 88, dimensions: [90, 90, 88, 92, 92, 90],
          difficulty: 'medium', reason: 'Good question', concept: 'sample concept ' + it.i,
          answers: ['A1', 'A2', 'A3', 'RareX'], any_count: 85000,
          prepared: Array.from({ length: 10 }, (_, k) => ({ de: 'Antwort ' + k, en: 'Answer ' + k, choice_pct: 5 }))
        }))
      : userPayload.slots.map(sl => ({
          i: sl.i, de: `Nenne ein Beispiel ${sl.i} aus ${sl.topic}.`, en: `Name an example ${sl.i} from ${sl.topic}.`,
          rare: 'Seltenes Beispiel',
          candidates: Array.from({ length: 10 }, (_, k) => ({ de: 'Antwort ' + k, en: 'Answer ' + k }))
        }));
    return new Response(JSON.stringify({
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ items }) } }],
      usage: { total_tokens: 120 }
    }), { status: 200 });
  };

  const res = await runBulk(
    { count: 4, concurrency: 2, batchSize: 2, dryRun: false },
    { TURSO_DATABASE_URL: 'https://mock.turso.io\u2028', TURSO_AUTH_TOKEN: 'tok\u2028en\n', NVIDIA_API_KEY: 'nv-test', DEEPSEEK_API_KEY: 'ds-test' },
    mockFetch
  );
  assert.strictEqual(res.created, 2);
  assert.strictEqual(res.completed, 2);
  assert.strictEqual(res.failed, 0);
  assert(calledProviders.has('nvidia') && calledProviders.has('deepseek'), 'Both NVIDIA and AMD DeepSeek lanes must be used in parallel');
  console.log('OK · bulk-produce.cjs self-test passed (parallel NVIDIA + AMD DeepSeek verified)');
}

if (require.main === module) {
  const opts = parseArgs(process.argv.slice(2));
  (opts.selfTest ? runSelfTest() : runBulk(opts, process.env)).catch(err => {
    console.error('[bulk-produce] FEHLER:', err?.message || err);
    process.exit(1);
  });
}

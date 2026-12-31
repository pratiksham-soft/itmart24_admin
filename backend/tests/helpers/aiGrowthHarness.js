// Isolated actual-module loader: no app bootstrap, environment loading, network or live database.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const childProcess = require('node:child_process');
const ts = require('typescript');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const backend = path.resolve(__dirname, '../..');
const project = path.dirname(backend);
const source = path.join(backend, 'src');
const testRoot = path.resolve(project, '../itmart24_seo_audit/ai-growth-engine-01-r2/test-work');

function createHarness(options = {}) {
  const directoryRoot = options.testRoot || testRoot;
  fs.mkdirSync(directoryRoot, { recursive: true });
  const directory = fs.mkdtempSync(path.join(directoryRoot, 'isolated-'));
  const statePath = path.join(directory, 'ai-growth-engine-state.json');
  const cache = new Map();
  let cwd = backend, renameFailures = 0, uuidCountdown = 0, useStoreOverride = true;
  const envOverrides = {};
  if (options.pgPool) envOverrides.AI_GROWTH_ENGINE_STORAGE = 'postgres';
  const baseUser = { id: 7, name: 'Isolated admin', email: 'isolated@example.invalid', role: 'admin', status: 'active', session_id: 9, expires_at: '2099-01-01', created_at: '2026-01-01', updated_at: '2026-01-01' };
  let user = baseUser;
  const inside = p => path.resolve(String(p)).startsWith(directory + path.sep);
  const safeFs = { ...fs };
  for (const operation of ['writeFileSync', 'mkdirSync', 'unlinkSync']) {
    safeFs[operation] = (p, ...args) => {
      assert.ok(inside(p) || path.resolve(String(p)) === directory, `Blocked ${operation}: ${p}`);
      return fs[operation](p, ...args);
    };
  }
  safeFs.renameSync = (from, to) => {
    assert.ok(inside(from) && inside(to), 'Store rename stays in isolated directory');
    if (renameFailures > 0) { renameFailures--; throw Object.assign(new Error('INJECTED_FINAL_RENAME_FAILURE'), { code: 'EACCES' }); }
    return fs.renameSync(from, to);
  };
  const pool = { ...(options.pgPool ? { connect: () => options.pgPool.connect() } : {}), async query(sql, values) {
    if (sql.includes('FROM admin_sessions')) return { rowCount: user ? 1 : 0, rows: user ? [user] : [] };
    if (sql.startsWith('DELETE FROM admin_sessions')) return { rowCount: 1, rows: [] };
    if (sql.includes('FROM admin_settings')) return { rows: [{ setting_value: { provider: 'groq_replicate', fallbackToOpenai: true } }] };
    if (options.pgPool) return options.pgPool.query(sql, values);
    throw new Error('Unlisted isolated SQL');
  } };
  function load(filename) {
    filename = path.resolve(filename);
    if (cache.has(filename)) return cache.get(filename).exports;
    assert.ok(filename.startsWith(source + path.sep), 'Only application source can be loaded');
    const mod = { exports: {} }; cache.set(filename, mod);
    const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    const req = name => {
      if (name === 'fs') return safeFs;
      if (name === 'path') return path;
      if (name === 'async_hooks') return require('node:async_hooks');
      if (name === 'crypto') return { ...require('node:crypto'), randomUUID() {
        if (uuidCountdown > 0 && --uuidCountdown === 0) throw new Error('INJECTED_COMPUTATION_FAILURE');
        return require('node:crypto').randomUUID();
      } };
      if (name === 'bcrypt') return {}; // Session-profile tests never invoke password operations.
      if (name === 'axios') {if(!options.axios)throw new Error('AI network calls blocked by isolated harness');return options.axios;}
      if (name.endsWith('/config/firebaseAdmin')) {if(!options.firestore)throw new Error('Firestore blocked by isolated harness');return {firestore:options.firestore};}
      if (name === 'child_process' || name === 'node:child_process') return { ...childProcess, spawn: options.spawn || childProcess.spawn };
      if (['express', 'multer', 'isomorphic-dompurify'].includes(name)) return require(name);
      if (name.endsWith('analyticsPostgres.service')) return { getAnalyticsPool: async () => pool, getInitializedAnalyticsPool: () => pool };
      if (name.startsWith('.')) {
        let resolved = path.resolve(path.dirname(filename), name);
        if (!fs.existsSync(resolved)) resolved += '.ts';
        return load(resolved);
      }
      throw new Error('Unlisted dependency blocked: ' + name);
    };
    new Function('require', 'module', 'exports', 'process', compiled)(req, mod, mod.exports, {
      cwd: () => cwd, pid: process.pid,
      get env() {
        return {
          ...(useStoreOverride ? { AI_GROWTH_ENGINE_STORE_DIR: directory, AI_GROWTH_ENGINE_STORE_PATH: statePath } : {}),
          ...envOverrides,
        };
      },
    });
    return mod.exports;
  }
  const store = load(path.join(source, 'services/aiGrowthEngine/store.ts'));
  const seo = load(path.join(source, 'services/aiGrowthEngine/seo.service.ts'));
  const router = load(path.join(source, 'routes/aiGrowthEngine.routes.ts')).default;
  const product = seo.loadRetainedCohort().products[0];
  const row = (extra = {}) => ({ url: product.productUrl, clicks: 0, impressions: 50, ctr: 0, position: 14.1, ...extra });
  const add = (rows, extra = {}) => seo.importEvidence(JSON.stringify(rows), 'evidence.json', { sourceType: 'gsc', sourceLabel: 'Isolated measured evidence', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-28', timezone: 'America/Los_Angeles', ...extra }).evidence;
  const run = (extra = {}) => seo.runSeoAnalysis({ includeRetainedEvidence: false, maxProducts: 1, ...extra });
  async function request(method, url, body = {}, token = 'isolated-token', csv) {
    let bytes = Buffer.alloc(0), headers = {};
    if (csv) {
      const boundary = 'isolated-growth-boundary';
      bytes = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="sourceType"\r\n\r\ngsc\r\n--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="gsc.csv"\r\nContent-Type: text/csv\r\n\r\n${csv}\r\n--${boundary}--\r\n`);
      headers = { 'content-type': 'multipart/form-data; boundary=' + boundary, 'content-length': String(bytes.length) };
    }
    if (token) headers.authorization = 'Bearer ' + token;
    const req = Readable.from(bytes.length ? [bytes] : []);
    Object.assign(req, { method, url, body, headers, query: Object.fromEntries(new URL(url, 'https://isolated.invalid').searchParams) });
    return new Promise((resolve, reject) => {
      const res = { statusCode: 200, status(n) { this.statusCode = n; return this; }, json(data) { resolve({ status: this.statusCode, body: data }); return this; } };
      router.handle(req, res, error => error ? reject(error) : resolve({ status: 404 }));
    });
  }
  return {
    seo, store, router, product, row, add, run, request, statePath, directory, baseUser,
    load: relative => load(path.join(source, relative)),
    setUser: value => { user = value; },
    setEnv: (key, value) => { if (value === undefined) delete envOverrides[key]; else envOverrides[key] = String(value); },
    clearEnv: () => { for (const key of Object.keys(envOverrides)) delete envOverrides[key]; },
    failRename: (count = 1) => { renameFailures = count; },
    failComputation: () => { uuidCountdown = 4; },
    freshModules: (dir, { canonical = false } = {}) => { cwd = dir; useStoreOverride = !canonical; cache.clear(); },
    backend, project,
    close() {
      const resolved = path.resolve(directory);
      assert.ok(resolved.startsWith(directoryRoot + path.sep) && path.basename(resolved).startsWith('isolated-'));
      fs.rmSync(resolved, { recursive: true, force: true });
    },
  };
}

function loadFrontend(relative, mocks = {}) {
  const filename = path.resolve(project, 'frontend/src', relative);
  assert.ok(filename.startsWith(path.join(project, 'frontend/src') + path.sep));
  const nativeRequire = Module.createRequire(filename);
  const out = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const mod = { exports: {} };
  const req = name => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (['react', 'react/jsx-runtime'].includes(name)) return nativeRequire(name);
    if (name === './SeoMonitoringPanel') return loadFrontend('pages/AIGrowthEngine/SeoMonitoringPanel.tsx', mocks);
    if (['./AIProposalGeneration','./AIGenerationUsage'].includes(name)) return loadFrontend('pages/AIGrowthEngine/'+name.slice(2)+'.tsx',mocks);
    if (name === './growthUi') return loadFrontend('pages/AIGrowthEngine/growthUi.ts', mocks);
    throw new Error('Unlisted frontend dependency: ' + name);
  };
  new Function('require', 'module', 'exports', out)(req, mod, mod.exports);
  return mod.exports;
}
module.exports = { createHarness, loadFrontend };


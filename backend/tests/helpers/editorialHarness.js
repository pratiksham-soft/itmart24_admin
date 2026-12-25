const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const Module = require("node:module");

// Application imports never escape into Node's unguarded require graph.
// These installed packages are pure/rendering/runtime dependencies, not providers.
const SAFE_PACKAGES = new Set(["crypto", "express", "cors", "bcrypt", "isomorphic-dompurify",
  "react", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom/client", "react-dom/server"]);
// Node built-in runtime modules are not providers. Tests that exercise network
// behavior still inject their own `https`/`dns/promises` mocks, which take
// precedence over these defaults.
const SAFE_BUILTINS = new Set(["http", "https", "net", "dns/promises", "url", "tls", "zlib"]);
const PURE_FILES = new Set(["productEditorial.domain.ts", "productEditorial.body.domain.ts", "shopifyProductMapper.ts", "productListFilters.service.ts"]
  .map(name => path.resolve(__dirname, "../../src/services", name)));
const SOURCE_ROOTS = [path.resolve(__dirname, "../../src"), path.resolve(__dirname, "../../../frontend/src")];
const within = filename => SOURCE_ROOTS.some(root => filename.startsWith(root + path.sep));
function resolveSource(name, filename) {
  const base = path.resolve(path.dirname(filename), name);
  return [base, base + ".ts", base + ".tsx", base + ".js", path.join(base, "index.ts"), path.join(base, "index.tsx")]
    .find(candidate => within(candidate) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}
function load(relative, mocks = {}) {
  const filename = path.resolve(__dirname, "../../src", relative);
  if (!within(filename) || filename.includes(path.sep + "config" + path.sep)) {
    throw new Error("Test isolation: configuration/provider entry is not allowed: " + relative);
  }
  const localRequire = Module.createRequire(filename);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
      esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.require = name => {
    if (Object.prototype.hasOwnProperty.call(mocks, name)) return mocks[name];
    if (SAFE_PACKAGES.has(name) || SAFE_BUILTINS.has(name)) return localRequire(name);
    if (name.startsWith(".")) {
      const dependency = resolveSource(name, filename);
      if (dependency && PURE_FILES.has(dependency)) return load(path.relative(path.resolve(__dirname, "../../src"), dependency));
    }
    throw new Error("Test isolation: unlisted dependency must be explicitly injected: " + name + " from " + relative);
  };
  loaded._compile(code, filename);
  return loaded.exports;
}
// Firestore set({merge:true}) merges nested maps recursively; arrays/null and an
// explicit empty map replace their fields. update(mapField) replaces that map.
function mergeFirestoreMaps(previous, incoming) {
  const result = { ...(previous || {}) };
  for (const [key, value] of Object.entries(incoming)) {
    const map = value && typeof value === "object" && !Array.isArray(value) && typeof value.toMillis !== "function" && !(value instanceof Date);
    result[key] = map && Object.keys(value).length ? mergeFirestoreMaps(result[key], value) : value;
  }
  return result;
}
function memoryFirestore(initial = {}) {
  const records = new Map(Object.entries(initial));
  const clone = value => value === undefined ? undefined : value && typeof value.toMillis === "function" ? value : Array.isArray(value) ? value.map(clone) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clone(v)])) : value;
  let serial = Promise.resolve(), id = 0;
  const snapshot = p => ({ id: p.split("/").pop(), exists: records.has(p), data: () => clone(records.get(p)) });
  const rejectUndefined = value => { if (value === undefined) throw new Error("Undefined Firestore field"); if (value && typeof value === "object") Object.values(value).forEach(rejectUndefined); };
  const apply = (ref, value, options) => { rejectUndefined(value); records.set(ref.path, options?.update ? { ...records.get(ref.path), ...clone(value) } : options?.merge ? mergeFirestoreMaps(records.get(ref.path), clone(value)) : clone(value)); };
  const ref = p => ({ path: p, collection: name => ref(`${p}/${name}`), doc: name => ref(`${p}/${name || `auto-${++id}`}`), get: async () => snapshot(p), set: async (value, options) => apply(ref(p), value, options), update: async value => apply(ref(p), value, { update: true }) });
  return {
    records, collection: name => ref(name),
    runTransaction(callback) {
      const task = serial.then(async () => {
        const writes = []; let startedWriting = false;
        const tx = { get: async r => { if (startedWriting) throw new Error("Firestore reads must precede writes"); return snapshot(r.path); }, set: (r, value, options) => { startedWriting = true; writes.push(() => apply(r, value, options)); }, update: (r, value) => { startedWriting = true; writes.push(() => apply(r, value, { update: true })); } };
        const result = await callback(tx); writes.forEach(write => write()); return result;
      });
      serial = task.catch(() => {}); return task;
    },
  };
}
/*
 * Versioned in-memory Firestore for deterministic concurrency evidence.
 *
 * Unlike memoryFirestore (which serializes whole callbacks), this models
 * optimistic transactions: each attempt reads an immutable snapshot, buffers
 * writes, and commits only if every read path's version is unchanged. Conflicts
 * retry against committed state. A two-party barrier forces both first attempts
 * to read the same initial state, and commitOrder decides which side commits
 * first so both acquisition orders can be exercised deterministically.
 *
 * Options: barrier (async), abortAtAttempt, retryAtAttempt, commitOrder
 * (transaction ticket order), readFailure (path), maxAttempts.
 */
function versionedFirestore(initial = {}, options = {}) {
  const records = new Map(Object.entries(initial));
  const versions = new Map();
  const stats = { attempts: 0, commits: 0, conflicts: 0, aborts: 0, writes: 0, writeSets: [] };
  const clone = value => value === undefined ? undefined : value && typeof value.toMillis === "function" ? value : Array.isArray(value) ? value.map(clone) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clone(v)])) : value;
  const rejectUndefined = value => { if (value === undefined) throw new Error("Undefined Firestore field"); if (value && typeof value === "object") Object.values(value).forEach(rejectUndefined); };
  const snapshot = (map, p) => ({ id: p.split("/").pop(), exists: map.has(p), data: () => clone(map.get(p)) });
  const apply = (p, value, writeOptions) => {
    rejectUndefined(value);
    records.set(p, writeOptions?.update ? { ...records.get(p), ...clone(value) } : writeOptions?.merge ? mergeFirestoreMaps(records.get(p), clone(value)) : clone(value));
    versions.set(p, (versions.get(p) || 0) + 1);
  };
  const directGet = async p => {
    if (options.readFailure === p) throw new Error("INJECTED_READ_FAILURE");
    return snapshot(records, p);
  };
  let id = 0;
  const ref = p => ({
    path: p,
    collection: name => ref(`${p}/${name}`),
    doc: name => ref(`${p}/${name || `auto-${++id}`}`),
    get: () => directGet(p),
    set: async (value, writeOptions) => apply(p, value, writeOptions),
    update: async value => apply(p, value, { update: true }),
  });

  let ticketCounter = 0;
  let turn = 0;
  const turnResolvers = new Map();
  const waitTurn = position => {
    if (position < 0 || position <= turn) return Promise.resolve();
    return new Promise(resolve => turnResolvers.set(position, resolve));
  };
  const advanceTurn = () => {
    turn += 1;
    const resolve = turnResolvers.get(turn);
    if (resolve) { turnResolvers.delete(turn); resolve(); }
  };
  const maxAttempts = options.maxAttempts || 5;

  return {
    records, versions, stats, collection: name => ref(name),
    async runTransaction(callback) {
      const ticket = ticketCounter++;
      const commitPosition = options.commitOrder ? options.commitOrder.indexOf(ticket) : -1;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        stats.attempts += 1;
        const base = new Map([...records].map(([k, v]) => [k, clone(v)]));
        const readVersions = new Map(versions);
        const reads = new Set();
        const writes = [];
        let writing = false;
        const tx = {
          get: async r => {
            if (writing) throw new Error("Firestore reads must precede writes");
            if (options.readFailure === r.path) throw new Error("INJECTED_READ_FAILURE");
            reads.add(r.path);
            return snapshot(base, r.path);
          },
          set: (r, value, writeOptions) => { writing = true; writes.push([r.path, clone(value), writeOptions]); },
          update: (r, value) => { writing = true; writes.push([r.path, clone(value), { update: true }]); },
        };
        let result;
        try {
          result = await callback(tx);
        } catch (error) {
          stats.aborts += 1;
          throw error;
        }
        stats.writeSets.push(clone(writes));
        if (options.barrier && attempt === 0) await options.barrier();
        if (options.abortAtAttempt === attempt) {
          stats.aborts += 1;
          throw new Error("INJECTED_COMMIT_ABORT");
        }
        if (options.retryAtAttempt === attempt) {
          stats.conflicts += 1;
          continue;
        }
        await waitTurn(commitPosition);
        if ([...reads].some(p => (versions.get(p) || 0) !== (readVersions.get(p) || 0))) {
          stats.conflicts += 1;
          continue;
        }
        for (const [p, value, writeOptions] of writes) apply(p, value, writeOptions);
        stats.writes += writes.length;
        stats.commits += 1;
        if (commitPosition >= 0) advanceTurn();
        return result;
      }
      throw new Error("RETRY_LIMIT");
    },
  };
}

module.exports = { load, memoryFirestore, versionedFirestore };

// Compile actual source with explicit fake dependencies. Never initialize the app.
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const crypto = require("node:crypto");
const ts = require("typescript");
function load(relative, mocks = {}, extraExports = []) {
  const filename = path.resolve(__dirname, "../../src/services", relative);
  const source = fs.readFileSync(filename, "utf8") + (extraExports.length ? `\nexport { ${extraExports.join(", ")} };` : "");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.require = name => { if (!Object.hasOwn(mocks, name)) throw new Error(`Unexpected dependency: ${name}`); return mocks[name]; };
  loaded._compile(code, filename);
  return loaded.exports;
}
const templates = load("transactionalEmail.template.ts");
function loadAdminEmails({ accountStatus = "active", missingAccount = false } = {}) {
  const deliveries = [], records = new Map();
  const db = { collection: name => ({ doc: id => ({
    get: async () => ({ exists: records.has(`${name}/${id}`), data: () => records.get(`${name}/${id}`) }),
    set: async (value, options) => records.set(`${name}/${id}`, options?.merge ? { ...records.get(`${name}/${id}`), ...value } : value),
  }) }) };
  const service = load("email.service.ts", {
    nodemailer: { createTransport: () => ({ sendMail: async message => deliveries.push(message) }) },
    "./transactionalEmail.template": templates,
  }, ["NOTIFICATION_TYPE_LABELS"]);
  const auth = load("auth.service.ts", {
    bcrypt: {}, crypto,
    "../config/firebaseAdmin": { firestore: db, default: { firestore: { FieldValue: { serverTimestamp: () => new Date(), delete: () => null } } }, __esModule: true },
    "./analyticsPostgres.service": { getAnalyticsPool: async () => ({ query: async () => ({ rowCount: missingAccount ? 0 : 1, rows: [{ id: "admin-test", email: "admin@example.test", name: "Administrator", status: accountStatus }] }) }) },
    "./email.service": { sendSmtpEmail: async message => deliveries.push(message) },
    "./transactionalEmail.template": templates,
    "./adminAuth.service": {},
  }, ["buildForgotPasswordOtpEmail"]);
  return { service, auth, templates, deliveries, records };
}
module.exports = { loadAdminEmails, templates };

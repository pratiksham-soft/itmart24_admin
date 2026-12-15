const assert = require("node:assert/strict");
const test = require("node:test");
const { loadAdminEmails } = require("./helpers/emailHarness");

test("admin reset template retains code, subject and expiry with a professional security layout", () => {
  const f = loadAdminEmails(); const copy = f.auth.buildForgotPasswordOtpEmail("004281");
  assert.equal(copy.subject, "Your ITMart24 admin password reset OTP");
  assert.match(copy.text, /Your verification code: 004281/); assert.match(copy.html, /004281/);
  assert.match(copy.text, /expires in 10 minutes/); assert.match(copy.html, /expires in 10 minutes/);
  assert.match(copy.html, /Reset your admin password/); assert.match(copy.text, /Do not share/);
  assert.doesNotMatch(copy.html, /v:roundrect|<script/);
});

test("active-admin reset trigger retains OTP hashing, recipient, expiry and resend cooldown", async () => {
  const f = loadAdminEmails();
  await f.auth.requestForgotPasswordOtp(" Admin@Example.test ");
  assert.equal(f.deliveries.length, 1); assert.equal(f.deliveries[0].to, "admin@example.test");
  const otp = f.deliveries[0].text.match(/Your verification code: (\d{6})/)[1];
  const stored = f.records.get("auth_password_reset_otps/admin-test");
  assert.notEqual(stored.otpHash, otp); assert.equal(stored.maxAttempts, 5);
  assert.ok(stored.expiresAt.getTime() - Date.now() > 590000);
  await assert.rejects(f.auth.requestForgotPasswordOtp("admin@example.test"), /Please wait/);
  assert.equal(f.deliveries.length, 1);
});

test("unknown and inactive admins still receive no reset email", async () => {
  for (const options of [{ missingAccount: true }, { accountStatus: "inactive" }]) {
    const f = loadAdminEmails(options);
    assert.equal((await f.auth.requestForgotPasswordOtp("admin@example.test")).success, true);
    assert.equal(f.deliveries.length, 0); assert.equal(f.records.size, 0);
  }
});

test("all seven alert variants retain subject, fields, recipient and plain text with escaped HTML", async () => {
  const names = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM_EMAIL", "SMTP_FROM_NAME", "NOTIFICATION_ALERT_EMAIL_TO"];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  try {
    Object.assign(process.env, { SMTP_HOST: "smtp.example.test", SMTP_USER: "fake-user", SMTP_PASS: "fake-pass", SMTP_FROM_EMAIL: "alerts@example.test", SMTP_FROM_NAME: "ITMart24", NOTIFICATION_ALERT_EMAIL_TO: "admin@example.test" });
    const f = loadAdminEmails();
    assert.equal(Object.keys(f.service.NOTIFICATION_TYPE_LABELS).length, 7);
    for (const [type, label] of Object.entries(f.service.NOTIFICATION_TYPE_LABELS)) {
      const input = { type, title: 'North & South <Vendor>', message: 'Review <script>alert("x")</script>\nAdditional details', occurredAt: "30 Oct 2026, 15:45", sourceId: "test-event-123", relatedRoute: "/products/pending?source=vendor&tab=review" };
      await f.service.sendNotificationEmail(input);
      const sent = f.deliveries.at(-1);
      assert.equal(sent.to, "admin@example.test"); assert.equal(sent.subject, `[ITMart24 Alerts] ${label}`);
      for (const value of [label, input.title, input.message, input.occurredAt, input.sourceId, input.relatedRoute]) assert.ok(sent.text.includes(value));
      assert.match(sent.html, /North &amp; South &lt;Vendor&gt;/); assert.doesNotMatch(sent.html, /<script>|<Vendor>/);
      assert.match(sent.html, /scope="row"/); assert.match(sent.html, /Admin notification/);
      if (type !== "payment.succeeded") assert.doesNotMatch(sent.html, /Payment Confirmed|successfully processed/);
    }
    assert.equal(f.deliveries.length, 7);
    delete process.env.NOTIFICATION_ALERT_EMAIL_TO;
    const originalError = console.error; console.error = () => {};
    try { await f.service.sendNotificationEmail({ type: "vendor.registered" }); } finally { console.error = originalError; }
    assert.equal(f.deliveries.length, 7);
  } finally { for (const name of names) previous[name] === undefined ? delete process.env[name] : process.env[name] = previous[name]; }
});

const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { requireRole } = require("../src/auth");

test("role middleware blocks customer access to technician operations", () => {
  const middleware = requireRole("TECHNICIAN", "ADMIN");
  let statusCode = 0;
  let response;
  middleware({ user: { role: "CUSTOMER" } }, {
    status(code) { statusCode = code; return this; },
    json(payload) { response = payload; }
  }, () => { throw new Error("Must not be allowed"); });
  assert.equal(statusCode, 403);
  assert.equal(response.success, false);
});

test("JWT can be signed and verified with restricted algorithm and issuer", () => {
  const secret = "test-secret-not-for-production-32-character-string";
  const token = jwt.sign({}, secret, { subject: "7", issuer: "jbro-servicehub", algorithm: "HS256", expiresIn: "1h" });
  const claims = jwt.verify(token, secret, { algorithms: ["HS256"], issuer: "jbro-servicehub" });
  assert.equal(claims.sub, "7");
});

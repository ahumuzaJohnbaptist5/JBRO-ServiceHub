const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");

let server;
let base;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

test("welcome and CRUD lifecycle", async () => {
  let response = await fetch(base + "/");
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);

  response = await fetch(base + "/api/repairs", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerName: "Demo Customer", device: "HP EliteBook", issue: "No power" })
  });
  assert.equal(response.status, 201);
  const created = (await response.json()).data;
  assert.equal(created.status, "pending");

  response = await fetch(base + "/api/repairs/" + created.id);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.device, "HP EliteBook");

  response = await fetch(base + "/api/repairs/" + created.id, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "in_progress" })
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.status, "in_progress");

  response = await fetch(base + "/api/repairs/" + created.id, { method: "DELETE" });
  assert.equal(response.status, 200);

  response = await fetch(base + "/api/repairs/" + created.id);
  assert.equal(response.status, 404);
});

test("invalid request returns HTTP 400", async () => {
  const response = await fetch(base + "/api/repairs", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerName: "" })
  });
  assert.equal(response.status, 400);
});

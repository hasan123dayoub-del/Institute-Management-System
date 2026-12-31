import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import app from "../app.js";
import { login } from "../services/authService.js";
import { id, text } from "../lib/input.js";

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

const postLogin = (body) =>
  fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

test("login rejects query operators instead of email and password", async () => {
  const res = await postLogin({ email: { $ne: null }, password: { $ne: null } });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, "VALIDATION");
});

test("the login service refuses non-string credentials before querying the database", async () => {
  await assert.rejects(login({ email: { $gt: "" }, password: "x" }), { status: 400 });
  await assert.rejects(login({ email: "a@b.co", password: { $ne: null } }), { status: 400 });
});

test("input guards only let plain strings and valid ids through", () => {
  assert.equal(text("active"), "active");
  assert.throws(() => text({ $ne: "x" }), { status: 400 });
  assert.throws(() => text(["a", "b"]), { status: 400 });
  assert.equal(id("64b7f0c2a1b2c3d4e5f60718"), "64b7f0c2a1b2c3d4e5f60718");
  assert.throws(() => id({ $ne: null }), { code: "BAD_ID" });
  assert.throws(() => id("not-an-id"), { code: "BAD_ID" });
});

test("repeated failed logins from one address are rate limited", async () => {
  let res;
  for (let i = 0; i < 12; i += 1) {
    res = await postLogin({ email: "not-an-email", password: "x" });
    if (res.status === 429) break;
  }
  assert.equal(res.status, 429);
  assert.equal((await res.json()).code, "TOO_MANY_REQUESTS");
});

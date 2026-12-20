import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import assert from "node:assert/strict";
import worker from "./dist/server/index.js";
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync("drizzle/0000_employment.sql", "utf8"));
db.exec(fs.readFileSync("drizzle/0001_admin.sql", "utf8"));
const files = new Map();
const env = {
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind: (...args) => ({
          first: () => stmt.get(...args),
          run: () => stmt.run(...args),
        }),
      };
    },
  },
  BUCKET: { put: (k, b) => files.set(k, b), delete: (k) => files.delete(k) },
};
const sample = {
  name: "Sample User",
  email: "  Test@EXAMPLE.org ",
  phone: "9876543210",
  dob: "2000-04-05",
  district: "Kollam",
  skills: "Teaching",
  qualification: "BA",
  agree: "yes",
};
async function post(path, data) {
  const form = new FormData();
  for (const [k, v] of Object.entries(data)) form.append(k, v);
  return worker.fetch(
    new Request("https://test.local/api/" + path, {
      method: "POST",
      headers: { "X-SJP": "1" },
      body: path === "register" ? form : JSON.stringify(data),
    }),
    env,
  );
}
for (const k in sample)
  assert.equal((await post("register", { ...sample, [k]: "" })).status, 400, k);
for (const b of ["wrong", "%PDF-" + "a".repeat(2097152) + "%%EOF"])
  assert.equal(
    (
      await post("register", {
        ...sample,
        resume: new File([b], "test.pdf", { type: "application/pdf" }),
      })
    ).status,
    400,
  );
const { adultCutoff } = await import("./src/validation.js");
assert.equal(adultCutoff("2024-02-29"), "2006-02-28");
const cutoff = adultCutoff();
const minor = new Date(Date.parse(cutoff) + 86400000)
  .toISOString()
  .slice(0, 10);
assert.equal(
  (await (await post("register", { ...sample, dob: minor })).json()).error,
  "dob",
);
sample.dob = cutoff;
sample.qualification = "None";
const r = await post("register", {
  ...sample,
  resume: new File(["%PDF-1.7\n%%EOF"], "a.pdf", { type: "application/pdf" }),
});
assert.equal(r.status, 201);
assert.equal(files.size, 1);
const data = await r.json();
assert.equal(
  (await post("login", { id: data.id, email: "wrong@example.org" })).status,
  401,
);
assert.deepEqual(
  await (
    await post("login", { id: data.id.toLowerCase(), email: sample.email })
  ).json(),
  { stage: 0 },
);
assert.deepEqual(await (await post("status", { id: data.id })).json(), data);
const row = db.prepare("select * from registrations").get();
assert.equal(row.email, "test@example.org");
assert.equal(row.phone, "+919876543210");
for (const change of [
  { email: "other@example.org" },
  { phone: "9999999999" },
]) {
  for (const path of ["register", "check"])
    assert.equal((await post(path, { ...sample, ...change })).status, 409);
  assert.throws(
    () =>
      db
        .prepare(
          "insert into registrations select ?,?,?,name,dob,district,qualification,skills,null,consent_version,created_at,stage from registrations",
        )
        .run(
          "other",
          change.email || row.email,
          change.phone ? "+91" + change.phone : row.phone,
        ),
    /UNIQUE/,
  );
}
assert.equal(
  (await worker.fetch(new Request("https://test.local/"), env)).status,
  200,
);
console.log(
  "PASS validation, files, normalization, uniqueness, registration and status",
);
const { pbkdf2Sync, randomBytes } = await import("node:crypto");
const salt = randomBytes(16).toString("hex"),
  pass = randomBytes(20).toString("hex");
let hash = Buffer.from(pass);
for (let i = 0; i < 6; i++)
  hash = pbkdf2Sync(hash, salt + i, 100000, 32, "sha256");
env.ADMIN_ACCOUNT = JSON.stringify({
  user: "owner",
  email: "owner@example.org",
  verifier: salt + ":" + hash.toString("hex"),
});
const adminReq = (action, cookie = "") =>
  worker.fetch(
    new Request("https://test.local/api/admin-" + action, {
      method: "POST",
      headers: { "X-SJP": "1", cookie },
      body: "{}",
    }),
    env,
  );
assert.equal((await adminReq("summary")).status, 401);
assert.equal(
  (await post("admin-login", { email: "other", id: pass })).status,
  401,
);
assert.equal(
  (await post("admin-login", { email: "owner", id: "wrong" })).status,
  401,
);
for (const email of ["owner", "OWNER@example.org"]) {
  const res = await post("admin-login", { email, id: pass });
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie").split(";")[0];
  assert.equal(
    (await (await adminReq("summary", cookie)).json()).totals.total,
    1,
  );
  await adminReq("logout", cookie);
  assert.equal((await adminReq("summary", cookie)).status, 401);
}
console.log("PASS admin aliases, access control and logout");
const { districts, invalid } = await import("./src/validation.js");
assert.equal(new Set(districts).size, 14);
for (const district of districts)
  assert.equal(
    await invalid({ ...sample, district: district.split("|")[0] }),
    undefined,
  );
for (const [field, value] of Object.entries({
  district: "Unknown",
  email: "test@",
  phone: "123",
  dob: "2001-02-29",
  agree: "no",
}))
  assert.equal(await invalid({ ...sample, [field]: value }), field);
const { data: guides } = await import("./src/data.js");
for (const [categories, title, description, host, ...steps] of guides) {
  assert.ok(host.includes("."));
  assert.ok(steps.length >= 4);
  for (const text of [title, description, ...steps]) {
    const [en, ml] = text.split("|");
    assert.ok(en.length > 0 && /[\u0D00-\u0D7F]/.test(ml), en);
  }
}
console.log("PASS district list, form validation and bilingual guide content");

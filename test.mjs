import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import assert from "node:assert/strict";
import worker from "./dist/server/index.js";
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync("drizzle/0000_employment.sql", "utf8"));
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

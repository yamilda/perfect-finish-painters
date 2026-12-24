// Contact-form lead route: SJ Tech spam guard + delivery. Every request goes to a fake
// fetch, so nothing here reaches Senku, Resend or the guard. Run: npm test
// The last two tests read ContactForm.tsx as text (the runner can't load JSX).
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import test, { mock } from "node:test";
import { handleLead, SENKU_URL } from "../src/lib/lead.ts";
import { isSpamByLeadGuard, LEAD_GUARD_SITE } from "../src/lib/lead-guard.ts";

const GUARD_URL = "https://sjtechllc.com/api/lead-guard";
const RESEND_URL = "https://api.resend.com/emails";
const ID = "33333333-3333-4333-8333-333333333333";
const SECRET = "fake-guard-secret-for-tests";
const ENV = {
  LEAD_GUARD_SECRET: SECRET,
  RESEND_API_KEY: "re_fake_for_tests",
  LEAD_EMAIL_FROM: "Website Leads <leads@example.test>",
  LEAD_EMAIL_TO: "owner@example.test",
  LEAD_EMAIL_BCC: "copy@example.test",
};
const lead = {
  name: "Casey Example",
  phone: "609-555-0142",
  email: "casey@example.test",
  service: "Interior Painting",
  notes: "Two bedrooms and a hallway.",
  website: "",
  submissionId: ID,
  utmSource: "google",
  elapsedMs: 8423,
};

const warn = mock.method(console, "warn", () => {});
const info = mock.method(console, "info", () => {});

// Records every call and answers by URL. `guard` decides what the spam guard replies.
function fakeFetch(guard = () => Response.json({ verdict: "pass", id: "g1" })) {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push({ url: String(url), init });
    return String(url) === GUARD_URL ? guard(init) : new Response("{}", { status: 200 });
  };
  return { calls, fetchFn, urls: () => calls.map((c) => c.url) };
}

test("guard says spam: a real lead's success response plus held: true, and nothing is delivered", async () => {
  warn.mock.resetCalls();
  info.mock.resetCalls();
  const spam = fakeFetch(() => Response.json({ verdict: "spam", id: "g2" }));
  const r = await handleLead(lead, ENV, spam.fetchFn);

  const pass = fakeFetch();
  const delivered = await handleLead(lead, ENV, pass.fetchFn);
  assert.deepEqual(delivered, { status: 200, body: { ok: true, id: ID } });
  // Same status and body, plus the one field that tells the form not to count it as a lead.
  assert.deepEqual(r, { status: delivered.status, body: { ...delivered.body, held: true } });
  assert.deepEqual(spam.urls(), [GUARD_URL]); // no Senku, no owner email, no BCC
  // One log line, no lead details in it.
  assert.deepEqual(warn.mock.calls.map((c) => c.arguments), [["lead filtered by SJ Tech guard"]]);
  assert.equal(info.mock.callCount(), 1); // only the real lead got a delivery receipt
});

test("guard says pass: Senku and the owner email go out exactly as before", async () => {
  const f = fakeFetch();
  const r = await handleLead(lead, ENV, f.fetchFn);

  assert.deepEqual(r, { status: 200, body: { ok: true, id: ID } });
  assert.deepEqual(f.urls(), [GUARD_URL, SENKU_URL, RESEND_URL]);
  assert.deepEqual(JSON.parse(f.calls[1].init.body), {
    slug: "perfect-finish-painters",
    name: "Casey Example",
    phone: "609-555-0142",
    email: "casey@example.test",
    projectTypes: "Interior Painting",
    notes: "Two bedrooms and a hallway.",
    leadSource: "contact-form",
    utm_source: "google",
  });
  const email = JSON.parse(f.calls[2].init.body);
  assert.deepEqual(email.to, ["owner@example.test"]);
  assert.deepEqual(email.bcc, ["copy@example.test"]);
  assert.equal(email.reply_to, "casey@example.test");
  assert.equal(f.calls[2].init.headers["Idempotency-Key"], `pf-lead/${ID}`);
});

test("guard down (network error, timeout, 500, bad JSON, odd verdict): lead is still delivered", async () => {
  const failures = {
    "network error": () => { throw new TypeError("fetch failed"); },
    timeout: () => { throw new DOMException("The operation was aborted due to timeout", "TimeoutError"); },
    "500": () => new Response("down", { status: 500 }),
    "bad JSON": () => new Response("<html>oops</html>", { status: 200 }),
    "odd verdict": () => Response.json({ verdict: "maybe" }),
  };
  for (const [name, guard] of Object.entries(failures)) {
    const f = fakeFetch(guard);
    const r = await handleLead(lead, ENV, f.fetchFn);
    assert.deepEqual(r, { status: 200, body: { ok: true, id: ID } }, name);
    assert.deepEqual(f.urls(), [GUARD_URL, SENKU_URL, RESEND_URL], name);
  }
});

test("no LEAD_GUARD_SECRET: the guard is not called and the lead is delivered", async () => {
  for (const secret of [undefined, "", "   "]) {
    const f = fakeFetch();
    const r = await handleLead(lead, { ...ENV, LEAD_GUARD_SECRET: secret }, f.fetchFn);
    assert.deepEqual(r, { status: 200, body: { ok: true, id: ID } });
    assert.deepEqual(f.urls(), [SENKU_URL, RESEND_URL]);
  }
});

test("guard request is signed HMAC-SHA256(secret, `${ts}.${body}`) and carries only what the visitor typed", async () => {
  const f = fakeFetch();
  await handleLead(lead, ENV, f.fetchFn);
  const { init } = f.calls[0];
  const ts = init.headers["x-sjtech-timestamp"];

  assert.equal(init.method, "POST");
  assert.equal(init.headers["content-type"], "application/json");
  assert.equal(init.headers["x-sjtech-client"], "perfect-finish-painters");
  assert.equal(LEAD_GUARD_SITE, "perfect-finish-painters");
  assert.match(ts, /^\d{10}$/);
  assert.ok(Math.abs(Number(ts) - Date.now() / 1000) < 5);
  assert.equal(
    init.headers["x-sjtech-signature"],
    crypto.createHmac("sha256", SECRET).update(`${ts}.${init.body}`).digest("hex"),
  );
  assert.ok(init.signal instanceof AbortSignal);
  // No honeypot, submissionId or UTM values in what the guard sees.
  assert.deepEqual(JSON.parse(init.body), {
    formType: "contact-form",
    lead: {
      name: "Casey Example",
      email: "casey@example.test",
      phone: "609-555-0142",
      message: "Two bedrooms and a hallway.",
      fields: { service: "Interior Painting" },
    },
    elapsedMs: 8423,
  });
});

test("isSpamByLeadGuard: fixed clock signature, URL override, elapsedMs omitted when unknown, long text capped", async () => {
  const calls = [];
  const fetchFn = async (url, init) => { calls.push({ url, init }); return Response.json({ verdict: "spam" }); };
  const env = { LEAD_GUARD_SECRET: ` ${SECRET} `, LEAD_GUARD_URL: "https://guard.example.test/check" };
  const spam = await isSpamByLeadGuard(
    { name: "Casey Example", phone: "609-555-0142", message: "x".repeat(6000), fields: { service: undefined } },
    { env, fetchFn, now: () => 1_763_200_000_123 },
  );

  assert.equal(spam, true);
  const { url, init } = calls[0];
  const body = JSON.parse(init.body);
  assert.equal(url, "https://guard.example.test/check");
  assert.equal(init.headers["x-sjtech-timestamp"], "1763200000");
  assert.equal(
    init.headers["x-sjtech-signature"],
    crypto.createHmac("sha256", SECRET).update(`1763200000.${init.body}`).digest("hex"),
  );
  assert.equal("elapsedMs" in body, false);
  assert.equal(body.lead.message.length, 5000);
  assert.deepEqual(body.lead.fields, {});
});

test("isSpamByLeadGuard: a guard that never answers is abandoned at the timeout and counts as pass", async () => {
  // The interval stands in for the open socket a real request holds: the timeout timer on
  // its own does not keep Node running.
  const hang = (_url, init) =>
    new Promise((_, reject) => {
      const socket = setInterval(() => {}, 1000);
      init.signal.addEventListener("abort", () => { clearInterval(socket); reject(init.signal.reason); });
    });
  const started = Date.now();
  const spam = await isSpamByLeadGuard({ name: "Casey Example" }, { env: ENV, fetchFn: hang, timeoutMs: 30 });
  assert.equal(spam, false);
  assert.ok(Date.now() - started < 2000);
});

test("existing checks still run first: honeypot and invalid leads never reach the guard", async () => {
  const f = fakeFetch(() => Response.json({ verdict: "spam" }));
  assert.deepEqual(await handleLead({ ...lead, website: "https://spam.example" }, ENV, f.fetchFn), { status: 200, body: { ok: true } });
  assert.equal((await handleLead({ ...lead, phone: "123" }, ENV, f.fetchFn)).status, 400);
  assert.equal((await handleLead({ ...lead, name: "" }, ENV, f.fetchFn)).status, 400);
  assert.equal((await handleLead([lead], ENV, f.fetchFn)).status, 400);
  assert.deepEqual(f.urls(), []);
});

test("delivery failure still returns the 502 call-us error after a guard pass", async () => {
  const calls = [];
  const fetchFn = async (url) => {
    calls.push(String(url));
    return String(url) === GUARD_URL ? Response.json({ verdict: "pass" }) : new Response("no", { status: 500 });
  };
  const r = await handleLead(lead, ENV, fetchFn);
  assert.equal(r.status, 502);
  assert.match(r.body.error, /\(609\) 377-4226/);
  assert.deepEqual(calls, [GUARD_URL, SENKU_URL, RESEND_URL]);
});

test("held is only on a guard spam verdict: delivered, guard-down, no-secret and honeypot replies never carry it", async () => {
  const replies = {
    delivered: await handleLead(lead, ENV, fakeFetch().fetchFn),
    "guard down": await handleLead(lead, ENV, fakeFetch(() => new Response("down", { status: 500 })).fetchFn),
    "no secret": await handleLead(lead, { ...ENV, LEAD_GUARD_SECRET: undefined }, fakeFetch().fetchFn),
    honeypot: await handleLead({ ...lead, website: "https://spam.example" }, ENV, fakeFetch().fetchFn),
  };
  for (const [name, r] of Object.entries(replies)) {
    assert.equal(r.status, 200, name);
    assert.equal("held" in r.body, false, name);
  }
  const spam = await handleLead(lead, ENV, fakeFetch(() => Response.json({ verdict: "spam" })).fetchFn);
  assert.equal(spam.body.held, true);
});

// The form itself, as text with its comments removed, so a comment that names a rule can
// never satisfy a pin. `submit` is everything handleSubmit does before the component renders.
const form = readFileSync(new URL("../src/components/ContactForm.tsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/(^|\s)\/\/.*$/gm, "$1");
const submit = form.slice(form.indexOf("const handleSubmit"), form.indexOf("return ("));

test("contact form: elapsedMs is performance.now() read at submit, with no mount-time ref", () => {
  // A mount-time ref read ~0 ms when React hydrated the form on the visitor's click, so
  // real customers looked like instant bot submits and were filtered.
  assert.match(submit, /\belapsedMs: Math\.round\(performance\.now\(\)\),/);
  assert.equal(form.match(/elapsedMs/g).length, 1);
  assert.doesNotMatch(form, /useEffect|mountedAt|Date\.now/);
});

test("contact form: a held reply still shows the thank-you but fires no Lead analytics", () => {
  // Success analytics (Semetry lead_success + Meta Pixel Lead) sit inside the one held check.
  assert.match(
    submit,
    /if \(data\.held !== true\) \{\n\s+track\("lead_success", \{ formId: FORM_ID \}\);\n\s+if \(typeof window\.fbq === "function"\) window\.fbq\("track", "Lead", \{ content_name: "contact-form" \}\);\n\s+\}/,
  );
  assert.equal(form.match(/\bfbq\(/g).length, 1);
  assert.equal(form.match(/track\("lead_success"/g).length, 1);
  assert.doesNotMatch(form, /gtag|dataLayer|sendBeacon/);
  // held is read nowhere else, so the thank-you screen cannot depend on it.
  assert.equal(form.match(/\bheld\b/g).length, 1);
  assert.match(submit, /\n      setStatus\("sent"\);\n/);
});

test("contact form: its source is explicit (formType contact, Semetry form id contact-form)", () => {
  assert.match(submit, /body: JSON\.stringify\(\{\n\s+formType: "contact",/);
  assert.match(form, /const FORM_ID = "contact-form";/);
  assert.match(form, /<form id=\{FORM_ID\} name="contact" onSubmit=\{handleSubmit\} onFocus=\{onStart\}/);
  assert.match(form, /track\("form_start", \{ formId: FORM_ID \}\)/);
});

test("lead source: formType contact (or none) is contact-form, quick is quick-form, in Senku and the guard", async () => {
  for (const [formType, source] of [["contact", "contact-form"], [undefined, "contact-form"], ["quick", "quick-form"]]) {
    const f = fakeFetch();
    const r = await handleLead({ ...lead, formType }, ENV, f.fetchFn);
    assert.equal(r.status, 200, String(formType));
    assert.equal(JSON.parse(f.calls[0].init.body).formType, source, String(formType));
    assert.equal(JSON.parse(f.calls[1].init.body).leadSource, source, String(formType));
  }
});

// ── Quick estimate form (Dec 22, 2026): town, photos, SMS consent ──────────────
import { validatePhotos, sniffPhoto, normalizeLead, PHOTO_LIMITS } from "../src/lib/lead.ts";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const WEBP = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
const quick = {
  formType: "quick",
  name: "Casey Example",
  phone: "609-555-0142",
  town: "Egg  Harbor Township",
  service: "Popcorn Ceiling Removal",
  notes: "Two bedrooms.",
  smsConsent: "true",
  page: "/popcorn-ceiling-removal",
  website: "",
  submissionId: ID,
  elapsedMs: 9000,
};

function senkuReplies(senku) {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url) === GUARD_URL) return Response.json({ verdict: "pass" });
    if (String(url) === SENKU_URL) return senku(init);
    return new Response("{}", { status: 200 });
  };
  return { calls, fetchFn };
}

test("quick form with photos: Senku first (multipart: town, consent, page, photos), then an email that links the stored photos", async () => {
  const { photos } = validatePhotos([JPEG, PNG]);
  const links = ["https://files.example/quiz-photos/a.jpg?token=1", "https://files.example/quiz-photos/b.png?token=2"];
  const f = senkuReplies(() => Response.json({ success: true, photoLinks: links }, { status: 201 }));
  const r = await handleLead(quick, ENV, f.fetchFn, photos);
  assert.deepEqual(r, { status: 200, body: { ok: true, id: ID } });
  assert.deepEqual(f.calls.map((c) => c.url), [GUARD_URL, SENKU_URL, RESEND_URL]);

  const guardBody = JSON.parse(f.calls[0].init.body);
  assert.equal(guardBody.formType, "quick-form");
  assert.deepEqual(guardBody.lead.fields, { service: "Popcorn Ceiling Removal", town: "Egg Harbor Township" });

  const fd = f.calls[1].init.body;
  assert.ok(fd instanceof FormData);
  assert.equal(fd.get("slug"), "perfect-finish-painters");
  assert.equal(fd.get("address"), "Egg Harbor Township");
  assert.equal(fd.get("projectTypes"), "Popcorn Ceiling Removal");
  assert.equal(fd.get("leadSource"), "quick-form");
  assert.equal(fd.get("smsConsent"), "true");
  assert.equal(fd.get("landing_page"), "/popcorn-ceiling-removal");
  assert.equal(fd.get("utm_source"), "website");
  const sent = fd.getAll("photos");
  assert.deepEqual(sent.map((p) => [p.name, p.type]), [["photo-1.jpg", "image/jpeg"], ["photo-2.png", "image/png"]]);

  const email = JSON.parse(f.calls[2].init.body);
  assert.match(email.subject, /^New quick estimate request — Casey Example$/);
  assert.equal("attachments" in email, false);
  for (const l of links) assert.ok(email.text.includes(l) && email.html.includes(l.replace(/&/g, "&amp;")));
  assert.match(email.text, /Town: Egg Harbor Township/);
  assert.match(email.text, /OK to text about this estimate: Yes/);
});

test("quick form with photos: Senku down still emails Brandon, with the photos attached", async () => {
  const { photos } = validatePhotos([JPEG]);
  const f = senkuReplies(() => new Response("down", { status: 500 }));
  const r = await handleLead(quick, ENV, f.fetchFn, photos);
  assert.equal(r.status, 200);
  const email = JSON.parse(f.calls[2].init.body);
  assert.equal(email.attachments.length, 1);
  assert.equal(email.attachments[0].filename, "photo-1.jpg");
  assert.equal(Buffer.from(email.attachments[0].content, "base64").subarray(0, 3).toString("hex"), "ffd8ff");
  assert.match(email.text, /1 photo\(s\) attached/);
});

test("quick form: the honeypot and the spam guard still stop it before any delivery", async () => {
  const { photos } = validatePhotos([JPEG]);
  const bot = senkuReplies(() => Response.json({ success: true }));
  assert.deepEqual(await handleLead({ ...quick, website: "https://spam.example" }, ENV, bot.fetchFn, photos), { status: 200, body: { ok: true } });
  assert.equal(bot.calls.length, 0);
  const spam = fakeFetch(() => Response.json({ verdict: "spam" }));
  const r = await handleLead(quick, ENV, spam.fetchFn, photos);
  assert.equal(r.body.held, true);
  assert.deepEqual(spam.urls(), [GUARD_URL]);
});

test("photos: only real JPEG/PNG/WebP bytes, at most 5, size-capped", () => {
  assert.equal(sniffPhoto(JPEG).type, "image/jpeg");
  assert.equal(sniffPhoto(PNG).type, "image/png");
  assert.equal(sniffPhoto(WEBP).type, "image/webp");
  assert.equal(sniffPhoto(new TextEncoder().encode("<svg onload=alert(1)>")), null);
  assert.equal(sniffPhoto(new TextEncoder().encode("GIF89a....")), null);
  assert.equal(validatePhotos([JPEG, new TextEncoder().encode("<html>")]).ok, false);
  assert.equal(validatePhotos(Array(6).fill(JPEG)).ok, false);
  const big = new Uint8Array(PHOTO_LIMITS.eachBytes + 1); big.set(JPEG);
  assert.equal(validatePhotos([big]).ok, false);
  const ok = validatePhotos([JPEG, PNG, WEBP]);
  assert.deepEqual(ok.photos.map((p) => p.name), ["photo-1.jpg", "photo-2.png", "photo-3.webp"]);
});

test("normalizeLead: SMS consent only on an explicit yes; formType and page are checked", () => {
  assert.equal(normalizeLead({ ...quick }).lead.smsConsent, true);
  for (const v of ["false", "", undefined, "yes please", 1]) {
    assert.equal("smsConsent" in normalizeLead({ ...quick, smsConsent: v }).lead, false, String(v));
  }
  assert.equal(normalizeLead({ ...quick, formType: "admin" }).ok, false);
  assert.equal("page" in normalizeLead({ ...quick, page: "https://evil.example/x" }).lead, false);
  assert.equal(normalizeLead({ ...quick, town: "x".repeat(61) }).ok, false);
});

const quickForm = readFileSync(new URL("../src/components/QuickEstimate.tsx", import.meta.url), "utf8");
test("quick form markup: Semetry can name it, honeypot present, consent box unchecked and optional", () => {
  assert.match(quickForm, /<form id=\{formId\} name="quick-estimate" aria-label="Quick estimate request"/);
  assert.match(quickForm, /name="website" tabIndex=\{-1\}/);
  assert.match(quickForm, /<input type="checkbox" name="smsConsent" className=/);
  assert.doesNotMatch(quickForm, /defaultChecked|name="smsConsent"[^>]*required/);
  // lead_success + Meta Lead only when SJ Tech's guard did not hold it.
  assert.match(quickForm, /if \(data\.held !== true\) \{\n\s+track\("lead_success"/);
  assert.match(quickForm, /fetch\("\/api\/lead", \{ method: "POST", body \}\)/);
});

// Website lead delivery (contact form + quick estimate form): Senku (Brandon's lead
// dashboard) and the owner email, so one failing never drops the other. SJ Tech gets a
// hidden BCC copy (LEAD_EMAIL_BCC). SJ Tech's spam guard is asked first; spam is
// delivered nowhere. Never log or echo lead fields.
//
// Without photos both go out at the same time. With photos (quick form) Senku goes
// first so the owner email can link the stored photos; if Senku fails, the email still
// goes out with the photos attached instead.

// The ".ts" is for Node's test runner, which runs this file as-is (npm test).
import { isSpamByLeadGuard } from "./lead-guard.ts";

export const SENKU_URL = "https://app.senkulab.com/api/quiz-submission";
export const SENKU_SLUG = "perfect-finish-painters";
const BUSINESS = "Perfect Finish Painters";
const TIMEOUT_MS = 8000;
// Senku uploads the photos and asks SJ Tech's guard before it answers.
const SENKU_PHOTO_TIMEOUT_MS = 20000;

const LIMITS = {
  name: 100,
  phone: 30,
  email: 254,
  service: 100,
  notes: 4000,
  submissionId: 36,
  utmSource: 200,
  utmMedium: 200,
  utmCampaign: 200,
  town: 60,
  page: 200,
  formType: 20,
} as const;

export type Lead = Partial<Record<keyof typeof LIMITS, string>> & { name: string; phone: string; smsConsent?: boolean };

// ── Photos (quick estimate form) ─────────────────────────────────────────────
// The browser resizes to <=1600 px JPEG before upload; these limits keep the whole
// request under Vercel's 4.5 MB body limit and refuse anything that isn't an image.
export const PHOTO_LIMITS = { count: 5, eachBytes: 1_600_000, totalBytes: 4_000_000 } as const;
export type LeadPhoto = { name: string; type: "image/jpeg" | "image/png" | "image/webp"; bytes: Uint8Array };

/** Identify an image by its first bytes (never by the browser's type or file name). */
export function sniffPhoto(b: Uint8Array): { type: LeadPhoto["type"]; ext: string } | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return { type: "image/png", ext: "png" };
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { type: "image/webp", ext: "webp" };
  return null;
}

export function validatePhotos(files: Uint8Array[]): { ok: true; photos: LeadPhoto[] } | { ok: false; error: string } {
  if (files.length > PHOTO_LIMITS.count) return { ok: false, error: `Up to ${PHOTO_LIMITS.count} photos, please.` };
  let total = 0;
  const photos: LeadPhoto[] = [];
  for (const [i, bytes] of files.entries()) {
    if (bytes.length === 0) continue;
    if (bytes.length > PHOTO_LIMITS.eachBytes) return { ok: false, error: "One of the photos is too large. Please try a smaller one." };
    total += bytes.length;
    if (total > PHOTO_LIMITS.totalBytes) return { ok: false, error: "The photos are too large together. Please send fewer." };
    const kind = sniffPhoto(bytes);
    if (!kind) return { ok: false, error: "Photos must be JPG, PNG or WebP images." };
    photos.push({ name: `photo-${i + 1}.${kind.ext}`, type: kind.type, bytes });
  }
  return { ok: true, photos };
}

export type Normalized =
  | { ok: true; spam: boolean; lead: Lead }
  | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function normalizeLead(input: unknown): Normalized {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, error: "Invalid request" };
  const body = input as Record<string, unknown>;
  // Honeypot: bots fill the hidden "website" field. Pretend success, send nothing.
  if (typeof body.website === "string" && body.website.trim()) return { ok: true, spam: true, lead: { name: "", phone: "" } };

  const lead: Record<string, string> = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const raw = body[key];
    if (raw == null || raw === "") continue;
    if (typeof raw !== "string" || raw.length > max) return { ok: false, error: `Invalid ${key}` };
    const v = raw.trim();
    if (v) lead[key] = key === "town" ? v.replace(/\s+/g, " ") : v;
  }
  if (!lead.name || !lead.phone) return { ok: false, error: "Name and phone are required" };
  if (lead.formType && lead.formType !== "contact" && lead.formType !== "quick") return { ok: false, error: "Invalid formType" };
  if (lead.page && !/^\/[A-Za-z0-9\-_/]*$/.test(lead.page)) delete lead.page;
  // Optional "OK to text me" box: only an explicit yes counts.
  const consent = body.smsConsent;
  const smsConsent = consent === true || consent === "true" || consent === "on";
  const digits = lead.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return { ok: false, error: "Enter a valid phone number" };
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return { ok: false, error: "Enter a valid email address" };
  if (lead.submissionId && !UUID.test(lead.submissionId)) return { ok: false, error: "Invalid submissionId" };
  return { ok: true, spam: false, lead: { ...(lead as unknown as Lead), ...(smsConsent ? { smsConsent: true } : {}) } };
}

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

function emailHtml(lead: Lead, photos: { links: string[]; attached: number }) {
  const row = (label: string, value?: string) =>
    value
      ? `<tr><td style="padding:10px 0;color:#667085;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;vertical-align:top;width:120px">${label}</td><td style="padding:10px 0;color:#101828;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(value)}</td></tr>`
      : "";
  const tel = lead.phone.replace(/[^\d+]/g, "");
  return `<!doctype html><html><body style="margin:0;padding:0;background:#eef2f6;font-family:Arial,Helvetica,sans-serif;color:#101828">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f6;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(16,24,40,.10)">
<tr><td style="background:#1e3a5f;padding:28px 32px;border-bottom:4px solid #2563eb"><div style="color:#93c5fd;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase">Website Lead</div><h1 style="margin:8px 0 2px;color:#fff;font-size:26px;line-height:1.2">New message from your website</h1><p style="margin:0;color:#cbd5e1;font-size:15px">${BUSINESS}</p></td></tr>
<tr><td style="padding:26px 32px 30px"><p style="margin:0 0 14px;color:#475467;font-size:14px;line-height:1.6">${lead.formType === "quick" ? "A customer sent a quick estimate request on perfectfinishpainter.com." : "A customer sent a message through the contact form on perfectfinishpainter.com."}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border-top:1px solid #e4e7ec;border-bottom:1px solid #e4e7ec">${row("Name", lead.name)}${row("Phone", lead.phone)}${row("Email", lead.email)}${row("Town", lead.town)}${row("Service", lead.service)}${row("Message", lead.notes)}${row("OK to text", lead.smsConsent ? "Yes, about this estimate" : undefined)}${row("Sent from", lead.page)}${photoRow(photos)}</table>
${tel ? `<a href="tel:${esc(tel)}" style="display:inline-block;margin-top:22px;background:#2563eb;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:8px">Call customer</a>` : ""}
${lead.email ? `<p style="margin:18px 0 0;color:#667085;font-size:13px">Reply to this email to answer the customer directly.</p>` : ""}</td></tr>
<tr><td style="background:#f8fafc;padding:18px 32px;text-align:center;color:#667085;font-size:12px;border-top:1px solid #e4e7ec">Sent by your website &middot; SJ Tech</td></tr>
</table></td></tr></table></body></html>`;
}

function photoRow(photos: { links: string[]; attached: number }) {
  if (photos.links.length > 0) {
    const links = photos.links
      .map((u, i) => `<a href="${esc(u)}" style="color:#2563eb;font-weight:700;margin-right:12px">Photo ${i + 1}</a>`)
      .join("");
    return `<tr><td style="padding:10px 0;color:#667085;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;vertical-align:top;width:120px">Photos</td><td style="padding:10px 0;color:#101828;font-size:15px;line-height:1.8">${links}<div style="color:#667085;font-size:12px">Links work for 14 days. The photos are also on the lead in Senku.</div></td></tr>`;
  }
  if (photos.attached > 0) {
    return `<tr><td style="padding:10px 0;color:#667085;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;vertical-align:top;width:120px">Photos</td><td style="padding:10px 0;color:#101828;font-size:15px">${photos.attached} attached to this email</td></tr>`;
  }
  return "";
}

function emailText(lead: Lead, photos: { links: string[]; attached: number }) {
  return [
    lead.formType === "quick" ? "Quick estimate request" : "",
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    lead.email && `Email: ${lead.email}`,
    lead.town && `Town: ${lead.town}`,
    lead.service && `Service: ${lead.service}`,
    lead.notes && `\nMessage:\n${lead.notes}`,
    lead.smsConsent ? "\nOK to text about this estimate: Yes" : "",
    photos.links.length ? `\nPhotos (links work for 14 days):\n${photos.links.map((u, i) => `Photo ${i + 1}: ${u}`).join("\n")}` : "",
    photos.attached ? `\n${photos.attached} photo(s) attached.` : "",
  ].filter(Boolean).join("\n");
}

type Env = { resendApiKey?: string; from?: string; to?: string; bcc?: string };

function toBase64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function deliverLead(lead: Lead, env: Env, submissionId: string, fetchFn: typeof fetch = fetch, photos: LeadPhoto[] = []) {
  const senkuFields: Record<string, string | undefined> = {
    slug: SENKU_SLUG,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    address: lead.town,
    projectTypes: lead.service,
    notes: lead.notes,
    leadSource: lead.formType === "quick" ? "quick-form" : "contact-form",
    utm_source: lead.utmSource || "website",
    utm_medium: lead.utmMedium,
    utm_campaign: lead.utmCampaign,
    landing_page: lead.page,
    smsConsent: lead.smsConsent ? "true" : undefined,
  };

  const postSenku = (): Promise<{ status: number; photoLinks: string[] }> => {
    if (photos.length === 0) {
      return fetchFn(SENKU_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(senkuFields),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).then((r) => { void r.body?.cancel().catch(() => {}); return { status: r.status, photoLinks: [] }; });
    }
    const fd = new FormData();
    for (const [k, v] of Object.entries(senkuFields)) if (v) fd.append(k, v);
    for (const p of photos) fd.append("photos", new Blob([p.bytes as BlobPart], { type: p.type }), p.name);
    return fetchFn(SENKU_URL, { method: "POST", body: fd, signal: AbortSignal.timeout(SENKU_PHOTO_TIMEOUT_MS) }).then(async (r) => {
      const data = (await r.json().catch(() => null)) as { photoLinks?: unknown } | null;
      const links = Array.isArray(data?.photoLinks) ? data.photoLinks.filter((u): u is string => typeof u === "string" && u.startsWith("https://")) : [];
      return { status: r.status, photoLinks: links.slice(0, PHOTO_LIMITS.count) };
    });
  };

  const sendEmail = (photoInfo: { links: string[]; attach: boolean }): Promise<number> => {
    if (!(env.resendApiKey && env.from && env.to)) return Promise.resolve(0);
    const shown = { links: photoInfo.links, attached: photoInfo.attach ? photos.length : 0 };
    return fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `pf-lead/${submissionId}`,
      },
      body: JSON.stringify({
        from: env.from,
        to: [env.to],
        ...(env.bcc ? { bcc: env.bcc.split(",").map((a) => a.trim()).filter(Boolean) } : {}),
        ...(lead.email ? { reply_to: lead.email } : {}),
        subject: `${lead.formType === "quick" ? "New quick estimate request" : "New website message"} — ${lead.name.replace(/[\r\n]+/g, " ")}`,
        html: emailHtml(lead, shown),
        text: emailText(lead, shown),
        ...(photoInfo.attach ? { attachments: photos.map((p) => ({ filename: p.name, content: toBase64(p.bytes) })) } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).then((r) => { void r.body?.cancel().catch(() => {}); return r.status; });
  };

  let senkuStatus: number;
  let emailStatus: number;
  if (photos.length === 0) {
    const [s, e] = await Promise.allSettled([postSenku(), sendEmail({ links: [], attach: false })]);
    senkuStatus = s.status === "fulfilled" ? s.value.status : -1;
    emailStatus = e.status === "fulfilled" ? e.value : -1;
  } else {
    const s = await postSenku().catch(() => ({ status: -1, photoLinks: [] as string[] }));
    senkuStatus = s.status;
    const saved = s.status >= 200 && s.status < 300;
    // Senku saved the photos: link them. Otherwise attach them so nothing is lost.
    const e = await sendEmail(saved && s.photoLinks.length > 0 ? { links: s.photoLinks, attach: false } : { links: [], attach: true }).catch(() => -1);
    emailStatus = e;
  }
  const senkuSaved = senkuStatus >= 200 && senkuStatus < 300;
  const emailed = emailStatus >= 200 && emailStatus < 300;
  return { ok: senkuSaved || emailed, senkuStatus, emailStatus, senkuSaved, emailed };
}

type LeadResponse = { status: number; body: { ok: true; id?: string; held?: true } | { error: string } };

// Everything /api/lead does once the body is parsed: validate, honeypot, SJ Tech spam
// guard, then deliver. Filtered spam gets the same success response as a real lead plus
// `held: true`, so the form shows its thank-you but does not count it as a lead.
export async function handleLead(
  input: unknown,
  env: Record<string, string | undefined> = process.env,
  fetchFn: typeof fetch = fetch,
  photos: LeadPhoto[] = [],
): Promise<LeadResponse> {
  const n = normalizeLead(input);
  if (!n.ok) return { status: 400, body: { error: n.error } };
  if (n.spam) return { status: 200, body: { ok: true } };

  const { lead } = n;
  const submissionId = lead.submissionId || crypto.randomUUID();
  const elapsedMs = (input as { elapsedMs?: unknown }).elapsedMs;
  const spam = await isSpamByLeadGuard(
    { name: lead.name, email: lead.email, phone: lead.phone, message: lead.notes, fields: { service: lead.service, town: lead.town } },
    { elapsedMs: typeof elapsedMs === "number" ? elapsedMs : undefined, env, fetchFn, ...(lead.formType === "quick" ? { formType: "quick-form" } : {}) },
  );
  if (spam) {
    console.warn("lead filtered by SJ Tech guard");
    return { status: 200, body: { ok: true, id: submissionId, held: true } };
  }

  const r = await deliverLead(lead, {
    resendApiKey: env.RESEND_API_KEY,
    from: env.LEAD_EMAIL_FROM,
    to: env.LEAD_EMAIL_TO,
    bcc: env.LEAD_EMAIL_BCC,
  }, submissionId, fetchFn, photos);

  // PII-free delivery receipt for Vercel logs.
  console.info(JSON.stringify({ evt: "lead_delivery", submissionId, form: lead.formType ?? "contact", photos: photos.length, senku: r.senkuStatus, email: r.emailStatus }));

  if (!r.ok) return { status: 502, body: { error: "We couldn't send your message. Please call (609) 377-4226." } };
  return { status: 200, body: { ok: true, id: submissionId } };
}

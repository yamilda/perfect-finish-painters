export const runtime = "nodejs";
// A quick-form lead with photos waits for Senku to store them before the owner email.
export const maxDuration = 60;

import { NextResponse } from "next/server";
import { handleLead, validatePhotos, PHOTO_LIMITS } from "@/lib/lead";

const MAX_BYTES = 16_000;
// Quick estimate form with photos: up to 5 resized images plus the fields, kept under
// Vercel's 4.5 MB request body limit.
const MAX_MULTIPART_BYTES = PHOTO_LIMITS.totalBytes + 200_000;
const ALLOWED_HOSTS = new Set(["perfectfinishpainter.com", "www.perfectfinishpainter.com", "localhost", "127.0.0.1"]);
const TEXT_FIELDS = ["name", "phone", "email", "service", "notes", "town", "page", "formType", "website", "submissionId", "utmSource", "utmMedium", "utmCampaign", "smsConsent"];
const TOO_BIG = "The photos are too large. Please send fewer or smaller photos.";

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    let host = "";
    try { host = new URL(origin).hostname; } catch {}
    if (!ALLOWED_HOSTS.has(host) && !host.endsWith(".vercel.app")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const contentType = req.headers.get("content-type") || "";
  if (contentType.startsWith("multipart/form-data")) {
    if (Number(req.headers.get("content-length") || 0) > MAX_MULTIPART_BYTES) {
      return NextResponse.json({ error: TOO_BIG }, { status: 413 });
    }
    let form: FormData;
    try {
      const raw = await req.arrayBuffer();
      if (raw.byteLength > MAX_MULTIPART_BYTES) return NextResponse.json({ error: TOO_BIG }, { status: 413 });
      form = await new Response(raw, { headers: { "content-type": contentType } }).formData();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const body: Record<string, unknown> = {};
    for (const key of TEXT_FIELDS) {
      const v = form.get(key);
      if (typeof v === "string") body[key] = v;
    }
    const elapsed = Number(form.get("elapsedMs"));
    if (Number.isFinite(elapsed)) body.elapsedMs = elapsed;
    const files: Uint8Array[] = [];
    for (const v of form.getAll("photos")) {
      if (typeof v === "string") return NextResponse.json({ error: "Invalid photos" }, { status: 400 });
      files.push(new Uint8Array(await v.arrayBuffer()));
    }
    const checked = validatePhotos(files);
    if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
    // Same validation, honeypot and SJ Tech spam guard as the JSON path, then delivery.
    const r = await handleLead(body, process.env, fetch, checked.photos);
    return NextResponse.json(r.body, { status: r.status });
  }

  if (Number(req.headers.get("content-length") || 0) > MAX_BYTES) {
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BYTES) {
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Validation, honeypot, SJ Tech spam guard and delivery live in handleLead (tests/lead.test.mjs).
  const r = await handleLead(body);
  return NextResponse.json(r.body, { status: r.status });
}

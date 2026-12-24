#!/usr/bin/env python3
"""Perfect Finish Painters: website leads per month, split by where they came from.

    python3 scripts/lead-source-report.py              # June 2026 through this month
    python3 scripts/lead-source-report.py --since 2026-11

Read-only. Prints counts only (never a name, phone or email). Needs SJ Tech's credentials,
so it runs on the SJ Tech machine, not on Vercel. Brandon asked for this on Dec 22, 2026:
"Keep form leads and quiz leads separate in the tracking so I can compare them at the end
of January."

Sources
  quiz          Senku estimate quiz (app.senkulab.com/quiz/perfect-finish-painters). Senku
                row with landing_page "/quiz/..." (captured since 2026-06-06; before the
                contact form was wired on 2026-11-09 every website lead was a quiz lead).
  quick form    "Quick request with photos" form, /api/lead formType quick. Senku
                lead_source "quick-form" (since 2026-12-22).
  contact form  Contact form on / and /contact, /api/lead. Senku lead_source "contact-form"
                (since 2026-11-09; before that it was a mailto: link and nothing was stored).

Where the numbers come from
  Senku quiz_submissions (Brandon's lead list): every lead that reached him, scoped to the
      Perfect Finish tenant only.
  SJ Tech Lead Guard (public."LeadGuardCheck", since 2026-11-17): spam it held, spam SJ Tech
      marked later, and held messages SJ Tech released to Brandon by email (those are real
      leads that never reach Senku, so they are added here).
  Semetry (semetry.analytics_events, since 2026-11-10) + Senku quiz_funnel_events (since
      2026-12-22): starts and sends for the funnel table.

Real lead = not a test, not spam, not a repeat. Test = name or email mentions SJ Tech,
"test" as a word in the name or email, or an SJ Tech / example address. Repeat = same phone
(last 10 digits) or email as an earlier lead within 30 days, whatever form it used.

Credentials (nothing is printed or written to the repo)
  SJ Tech DB: SUPABASE_DB_URL from the environment, else --sjtech-env
      (default ~/Projects/sjtechllc/.env.prod-db). Every query runs in BEGIN READ ONLY.
  Senku: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from the environment, else
      --senku-env <vercel env pull file>, else the script pulls the production env itself
      into a private temp folder (vercel CLI, project estimate-app) and deletes it at the end.
"""

from __future__ import annotations

import argparse
import collections
import csv
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

SLUG = "perfect-finish-painters"
ET = ZoneInfo("America/New_York")
SOURCES = ("quiz", "quick", "contact")
LABEL = {"quiz": "Quiz", "quick": "Quick form", "contact": "Contact form"}
# First day each source could be recorded (ET). Months before show "-" instead of 0.
RECORDED_SINCE = {"quiz": date(2026, 3, 1), "quick": date(2026, 12, 22), "contact": date(2026, 11, 9)}
CONTACT_FORM_WIRED = datetime(2026, 11, 9, tzinfo=ET)
LEAD_GUARD_SINCE = date(2026, 11, 17)
SEMETRY_SINCE = date(2026, 11, 10)
QUIZ_FUNNEL_SINCE = date(2026, 12, 22)
CONTACT_EVENTS_SINCE = date(2026, 12, 24)  # contact form form_start / lead_success
REPEAT_DAYS = 30
GUARD_FORM = {"contact-form": "contact", "quick-form": "quick", "senku-quiz": "quiz"}
TEST_NAME = re.compile(r"sj\s*tech|\btest\b", re.I)
TEST_EMAIL = re.compile(r"sjtech|\btest\b|@example\.(com|org|net)$|\.test$|\.invalid$", re.I)


# ── credentials ──────────────────────────────────────────────────────────────

def parse_env_file(path: str) -> dict[str, str]:
    out: dict[str, str] = {}
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            m = re.match(r"^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$", line.rstrip("\n"))
            if not m:
                continue
            v = m.group(2).strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                v = v[1:-1]
            out[m.group(1)] = v.replace("\\n", "").strip()
    return out


def senku_credentials(args) -> tuple[str, str]:
    url, key = os.environ.get("NEXT_PUBLIC_SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if url and key:
        return url.strip(), key.strip()
    if args.senku_env:
        env = parse_env_file(args.senku_env)
        return env["NEXT_PUBLIC_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]
    # Pull Senku's production env into a private temp folder, read two keys, delete it.
    base = os.environ.get("TMPDIR") or os.path.expanduser("~/.hermes/cache/scratch")
    os.makedirs(base, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="pfp-lead-report-", dir=base)
    os.chmod(tmp, 0o700)
    old_umask = os.umask(0o077)
    try:
        for cmd in (
            ["npx", "--yes", "vercel", "link", "--yes", "--project", "estimate-app", "--scope", "jellyjamys-projects"],
            ["npx", "--yes", "vercel", "env", "pull", "--environment=production", ".envpull"],
        ):
            r = subprocess.run(cmd, cwd=tmp, capture_output=True, text=True, timeout=180)
            if r.returncode != 0:
                sys.exit(f"vercel {' '.join(cmd[3:5])} failed (exit {r.returncode}). Is the vercel CLI logged in?")
        env = parse_env_file(os.path.join(tmp, ".envpull"))
        return env["NEXT_PUBLIC_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]
    finally:
        os.umask(old_umask)
        shutil.rmtree(tmp, ignore_errors=True)


def sjtech_pg_env(args) -> dict[str, str]:
    url = os.environ.get("SUPABASE_DB_URL") or parse_env_file(os.path.expanduser(args.sjtech_env))["SUPABASE_DB_URL"]
    u = urllib.parse.urlsplit(url.replace("?pgbouncer=true", ""))
    # Connection details go to psql through PG* variables, not the command line.
    return {
        **os.environ,
        "PGHOST": u.hostname or "",
        "PGPORT": str(u.port or 5432),
        "PGUSER": urllib.parse.unquote(u.username or ""),
        "PGPASSWORD": urllib.parse.unquote(u.password or ""),
        "PGDATABASE": (u.path or "/postgres").lstrip("/") or "postgres",
        "PGSSLMODE": "require",
        "PGCONNECT_TIMEOUT": "20",
    }


# ── data access (read-only) ──────────────────────────────────────────────────

def senku_get(base: str, key: str, table: str, params: dict[str, str]) -> list[dict]:
    rows: list[dict] = []
    offset = 0
    while True:
        q = urllib.parse.urlencode({**params, "offset": offset, "limit": 1000})
        req = urllib.request.Request(f"{base}/rest/v1/{table}?{q}", headers={"apikey": key, "Authorization": f"Bearer {key}"})
        with urllib.request.urlopen(req, timeout=60) as res:
            page = json.load(res)
        rows += page
        if len(page) < 1000:
            return rows
        offset += 1000


def pg_rows(pg_env: dict[str, str], sql: str) -> list[list[str]]:
    # No session-level SET on the shared pooler: one read-only transaction per query.
    r = subprocess.run(
        ["psql", "-X", "-q", "-t", "--csv", "-v", "ON_ERROR_STOP=1", "-c", "BEGIN READ ONLY", "-c", sql, "-c", "COMMIT"],
        env=pg_env, capture_output=True, text=True, timeout=120,
    )
    if r.returncode != 0:
        sys.exit(f"SJ Tech DB query failed: {r.stderr.strip()[:300]}")
    return [row for row in csv.reader(io.StringIO(r.stdout)) if row]


# ── classification ───────────────────────────────────────────────────────────

def ts(value: str) -> datetime:
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(ET)


def phone10(p: str | None) -> str:
    d = re.sub(r"\D", "", p or "")
    return d[-10:] if len(d) >= 10 else ""


def is_test(name: str | None, email: str | None, notes: str | None = None) -> bool:
    return bool(
        TEST_NAME.search(name or "")
        or (email and TEST_EMAIL.search(email))
        or re.search(r"sj\s*tech\s+test|authorized sj tech", notes or "", re.I)
    )


def senku_source(row: dict) -> str:
    ls, lp = (row.get("lead_source") or "").strip(), (row.get("landing_page") or "").strip()
    if ls == "contact-form":
        return "contact"
    if ls == "quick-form":
        return "quick"
    if ls == "Phone Call":
        return "phone"
    if lp.startswith("/quiz/"):
        return "quiz"
    if not lp and row["_at"] < CONTACT_FORM_WIRED:
        return "quiz"  # before Jun 6 the quiz saved no landing page; it was the only web form
    return "unknown"


def month_key(d: datetime | date) -> str:
    return f"{d.year:04d}-{d.month:02d}"


def months_between(first: date, last: date) -> list[str]:
    out, y, m = [], first.year, first.month
    while (y, m) <= (last.year, last.month):
        out.append(f"{y:04d}-{m:02d}")
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def month_end(key: str) -> date:
    y, m = map(int, key.split("-"))
    return (date(y + 1, 1, 1) if m == 12 else date(y, m + 1, 1)) - timedelta(days=1)


def cell(n: int, recorded_since: date, key: str) -> str:
    return "-" if month_end(key) < recorded_since else str(n)


# ── report ───────────────────────────────────────────────────────────────────

def main() -> None:
    ap = argparse.ArgumentParser(description=(__doc__ or "").split("\n")[0])
    ap.add_argument("--since", default="2026-06", help="first month, YYYY-MM (default 2026-06)")
    ap.add_argument("--senku-env", help="a `vercel env pull` file for the Senku project (estimate-app)")
    ap.add_argument("--sjtech-env", default="~/Projects/sjtechllc/.env.prod-db", help="file with SUPABASE_DB_URL")
    args = ap.parse_args()

    first = datetime.strptime(args.since, "%Y-%m").replace(tzinfo=ET)
    today = datetime.now(ET)
    months = months_between(first.date(), today.date())
    lookback = (first - timedelta(days=REPEAT_DAYS + 1)).astimezone(timezone.utc)

    pg_env = sjtech_pg_env(args)
    surl, skey = senku_credentials(args)

    tenants = senku_get(surl, skey, "company_settings", {"select": "user_id,slug", "slug": f"eq.{SLUG}"})
    if len(tenants) != 1:
        sys.exit(f"Expected one Senku company with slug {SLUG}, found {len(tenants)}")
    uid = tenants[0]["user_id"]

    # 1. Every lead that reached Brandon's Senku list (this tenant only).
    senku = senku_get(surl, skey, "quiz_submissions", {
        "select": "created_at,lead_source,landing_page,name,email,phone,notes",
        "user_id": f"eq.{uid}",
        "created_at": f"gte.{lookback.isoformat()}",
        "order": "created_at.asc",
    })
    leads = []
    for r in senku:
        r["_at"] = ts(r["created_at"])
        leads.append({"at": r["_at"], "source": senku_source(r), "phone": phone10(r.get("phone")),
                      "email": (r.get("email") or "").strip().lower(), "test": is_test(r.get("name"), r.get("email"), r.get("notes")),
                      "from": "senku"})

    # 2. SJ Tech Lead Guard: spam held / marked, and held leads released to Brandon by email.
    guard = pg_rows(pg_env, f"""
        select to_char("createdAt", 'YYYY-MM-DD"T"HH24:MI:SS"+00:00"'), "formType", verdict, status,
               coalesce(name, ''), coalesce(email, ''), coalesce(phone, '')
        from public."LeadGuardCheck"
        where "siteSlug" = '{SLUG}' and "createdAt" >= '{lookback.strftime("%Y-%m-%d %H:%M:%S")}'
        order by "createdAt" """)
    spam_marks = []
    spam = collections.Counter()
    for at_s, form_type, verdict, status, name, email, phone in guard:
        at, src = ts(at_s), GUARD_FORM.get(form_type, "unknown")
        if is_test(name, email):
            continue
        if status == "RELEASED":
            leads.append({"at": at, "source": src, "phone": phone10(phone), "email": email.strip().lower(),
                          "test": False, "from": "released"})
        elif verdict == "SPAM" or status == "MARKED_SPAM":
            spam[(month_key(at), src)] += 1
            if status == "MARKED_SPAM":  # it passed and reached Senku first; drop that copy
                spam_marks.append((at, phone10(phone), email.strip().lower()))

    # 3. Classify: test -> spam -> repeat -> real.
    leads.sort(key=lambda l: l["at"])
    last_seen: dict[tuple[str, str], datetime] = {}
    real, tests, repeats, other = collections.Counter(), collections.Counter(), collections.Counter(), collections.Counter()
    for l in leads:
        mk = month_key(l["at"])
        if l["source"] in ("phone", "unknown"):
            other[(mk, l["source"])] += 1
            continue
        if l["test"]:
            tests[mk] += 1
            continue
        if any(abs((l["at"] - at).total_seconds()) < 900 and ((p and p == l["phone"]) or (e and e == l["email"]))
               for at, p, e in spam_marks):
            continue  # already counted as spam from Lead Guard
        keys = [k for k in (("p", l["phone"]), ("e", l["email"])) if k[1]]
        repeat = any(k in last_seen and (l["at"] - last_seen[k]).days < REPEAT_DAYS for k in keys)
        for k in keys:
            last_seen[k] = l["at"]
        if repeat:
            repeats[mk] += 1
        else:
            real[(mk, l["source"])] += 1

    # 4. Funnel: Semetry (site) and Senku's own quiz step tracking.
    sem = pg_rows(pg_env, f"""
        select to_char(created_at at time zone 'America/New_York', 'YYYY-MM') m,
          count(distinct session_id) filter (where event_name in ('link_click', 'button_click')
            and coalesce(metadata->>'href', '') ~ '/quiz([?#/]|$)') quiz_clicks,
          count(distinct session_id) filter (where event_name = 'form_start' and metadata->>'formId' like 'quick-estimate%%') q_start,
          count(distinct session_id) filter (where event_name = 'form_submit' and metadata->>'formId' like 'quick-estimate%%') q_submit,
          count(distinct session_id) filter (where event_name = 'lead_success' and metadata->>'formId' like 'quick-estimate%%') q_ok,
          count(distinct session_id) filter (where event_name = 'form_start' and metadata->>'formId' = 'contact-form') c_start,
          count(distinct session_id) filter (where event_name = 'form_submit'
            and coalesce(metadata->>'formId', 'contact-form') = 'contact-form') c_submit,
          count(distinct session_id) filter (where event_name = 'lead_success' and metadata->>'formId' = 'contact-form') c_ok
        from semetry.analytics_events
        where site_key = '{SLUG}' and created_at >= '{first.astimezone(timezone.utc).isoformat()}'
        group by 1""".replace("%%", "%"))
    semetry = {row[0]: list(map(int, row[1:])) for row in sem}

    funnel_rows = senku_get(surl, skey, "quiz_funnel_events", {
        "select": "session_id,event,created_at", "user_id": f"eq.{uid}",
        "created_at": f"gte.{first.astimezone(timezone.utc).isoformat()}", "order": "created_at.asc",
    })
    sessions: dict[str, dict] = {}
    for r in funnel_rows:
        s = sessions.setdefault(r["session_id"], {"m": month_key(ts(r["created_at"])), "ok": False})
        s["ok"] = s["ok"] or r["event"] == "submit_ok"
    quiz_started = collections.Counter(s["m"] for s in sessions.values())
    quiz_sent = collections.Counter(s["m"] for s in sessions.values() if s["ok"])

    # ── print ──
    print(f"Perfect Finish Painters: website leads by source, {months[0]} to {months[-1]} (New York time)")
    print(f"Run {today:%Y-%m-%d %H:%M} ET. Real lead = reached Brandon (Senku, or released by SJ Tech's spam filter),")
    print(f"minus tests, spam and repeats (same phone or email within {REPEAT_DAYS} days). '-' = not recorded yet that month.\n")
    head = f"{'Month':<8} {'Quiz':>5} {'Quick form':>10} {'Contact form':>12} {'Total':>6} | {'Tests':>5} {'Spam':>5} {'Repeats':>7} {'Phone*':>6} {'Unclassified':>12}"
    print(head)
    print("-" * len(head))
    tot = collections.Counter()
    for mk in months:
        n = {s: real[(mk, s)] for s in SOURCES}
        sp = sum(spam[(mk, s)] for s in (*SOURCES, "unknown"))
        row_tot = sum(n.values())
        tot.update({**n, "total": row_tot, "tests": tests[mk], "spam": sp, "repeats": repeats[mk],
                    "phone": other[(mk, "phone")], "unknown": other[(mk, "unknown")]})
        spam_cell = "-" if month_end(mk) < LEAD_GUARD_SINCE else str(sp)
        print(f"{mk:<8} {cell(n['quiz'], RECORDED_SINCE['quiz'], mk):>5} {cell(n['quick'], RECORDED_SINCE['quick'], mk):>10} "
              f"{cell(n['contact'], RECORDED_SINCE['contact'], mk):>12} {row_tot:>6} | {tests[mk]:>5} {spam_cell:>5} "
              f"{repeats[mk]:>7} {other[(mk, 'phone')]:>6} {other[(mk, 'unknown')]:>12}")
    print("-" * len(head))
    print(f"{'Total':<8} {tot['quiz']:>5} {tot['quick']:>10} {tot['contact']:>12} {tot['total']:>6} | {tot['tests']:>5} "
          f"{tot['spam']:>5} {tot['repeats']:>7} {tot['phone']:>6} {tot['unknown']:>12}")
    spam_by_src = collections.Counter()
    for (mk, s), c in spam.items():
        if mk in months:
            spam_by_src[s] += c
    if spam_by_src:
        print("Spam held by source: " + ", ".join(f"{LABEL.get(s, s)} {c}" for s, c in sorted(spam_by_src.items())))
    print("* Phone = leads Brandon typed in by hand in Senku (not website leads, not in Total).\n")

    print("Funnel (distinct browser sessions). Quiz clicks = clicks to /quiz on the website (Semetry);")
    print("quiz started / sent = Senku's own step tracking; form started / submitted / sent = Semetry.")
    fh = (f"{'Month':<8} {'Quiz clicks':>11} {'started':>7} {'sent':>5} | {'Quick started':>13} {'submitted':>9} {'sent':>5} | "
          f"{'Contact started':>15} {'submitted':>9} {'sent':>5}")
    print(fh)
    print("-" * len(fh))
    for mk in months:
        s = semetry.get(mk, [0] * 7)
        print(f"{mk:<8} {cell(s[0], SEMETRY_SINCE, mk):>11} {cell(quiz_started[mk], QUIZ_FUNNEL_SINCE, mk):>7} "
              f"{cell(quiz_sent[mk], QUIZ_FUNNEL_SINCE, mk):>5} | {cell(s[1], RECORDED_SINCE['quick'], mk):>13} "
              f"{cell(s[2], RECORDED_SINCE['quick'], mk):>9} {cell(s[3], RECORDED_SINCE['quick'], mk):>5} | "
              f"{cell(s[4], CONTACT_EVENTS_SINCE, mk):>15} {cell(s[5], SEMETRY_SINCE, mk):>9} {cell(s[6], CONTACT_EVENTS_SINCE, mk):>5}")
    print("\nNotes: contact-form 'submitted' counts every press of Send, spam pitches included (the spam")
    print("filter decides after the browser reports it); 'sent' and the lead table do not. Semetry skips bots")
    print("and people who block analytics, so funnel numbers can be lower than lead counts.")


if __name__ == "__main__":
    main()

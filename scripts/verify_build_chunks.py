#!/usr/bin/env python3
# verify_build_chunks.py — بررسی سلامت بیلد Next.js standalone
# همه‌ی chunk هایی که HTMLهای prerender و build-manifest ها ارجاع می‌دهند
# باید واقعاً داخل .next/standalone/.next/static موجود باشند.
import re, sys, glob, os

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STANDALONE = os.path.join(ROOT, ".next", "standalone")
STATIC_DIR = os.path.join(STANDALONE, ".next", "static")

refs = set()

# 1) ارجاع‌های داخل HTMLهای prerendered
for f in glob.glob(os.path.join(STANDALONE, ".next", "server", "app", "**", "*.html"), recursive=True):
    try:
        html = open(f, encoding="utf-8", errors="ignore").read()
    except Exception:
        continue
    refs.update(re.findall(r"/_next/static/[^\"'\\]+?\.(?:js|css)", html))

# 2) ارجاع‌های داخل manifest ها
for f in glob.glob(os.path.join(STANDALONE, ".next", "**", "*manifest*.*"), recursive=True) + \
         glob.glob(os.path.join(STANDALONE, ".next", "server", "**", "*.js"), recursive=True):
    try:
        txt = open(f, encoding="utf-8", errors="ignore").read()
    except Exception:
        continue
    refs.update(re.findall(r"/_next/static/[^\"'\\]+?\.(?:js|css)", txt))

missing, ok = [], 0
for r in sorted(refs):
    rel = r.lstrip("/").replace("_next/", ".next/", 1)  # /_next/... → .next/...
    p = os.path.join(STANDALONE, rel)
    if os.path.isfile(p):
        ok += 1
    else:
        missing.append(r)

print(f"refs: {len(refs)}  ok: {ok}  missing: {len(missing)}")
for m in missing:
    print("  MISSING:", m)
sys.exit(1 if missing else 0)

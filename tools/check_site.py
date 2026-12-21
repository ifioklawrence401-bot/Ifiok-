"""
Verifies the portfolio actually runs — every file, every link, every script.

  1. Python syntax      — .py files compile
  2. JavaScript syntax  — `node --check` on each file
  3. Local links        — every local href/src in every .html exists on disk
  4. In-page anchors    — every #anchor has a matching id
  5. Script/DOM contract— ids + classes each script queries are in the page
  6. CSS coverage       — every class used in a page has a rule in its stylesheet
  7. HTML well-formed   — tags balanced (catches the unclosed-button class of bug)
  8. CSS sanity         — no unbalanced braces; [hidden] rule beats display rules
  9. JSON configs       — valid JSON

Run from the repo root:  python3 tools/check_site.py
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ok_count = 0
failures: list[str] = []


def ok(msg: str) -> None:
    global ok_count
    ok_count += 1
    print(f"  PASS  {msg}")


def fail(msg: str) -> None:
    failures.append(msg)
    print(f"  FAIL  {msg}")


def section(title: str) -> None:
    print(f"\n=== {title} ===")


REMOTE = re.compile(r"^(https?:|mailto:|tel:|data:|//)", re.I)
CONTRACT = re.compile(
    r"""(?:getElementById\(\s*["']([\w-]+)["']\s*\)"""
    r"""|querySelector(?:All)?\(\s*["']([^"']+)["']\s*\))"""
)

# --------------------------------------------------------------------------
section("1. Python syntax")
py_files = sorted(p for p in ROOT.rglob("*.py") if ".venv" not in p.parts)
for path in py_files:
    try:
        compile(path.read_text(encoding="utf-8"), str(path), "exec")
        ok(f"{path.relative_to(ROOT)} compiles")
    except SyntaxError as exc:
        fail(f"{path.relative_to(ROOT)} SyntaxError: {exc}")

# --------------------------------------------------------------------------
section("2. JavaScript syntax (node --check)")
js_files = sorted(p for p in ROOT.rglob("*.js") if "node_modules" not in p.parts)
for path in js_files:
    result = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
    if result.returncode == 0:
        ok(f"{path.relative_to(ROOT)} parses")
    else:
        fail(f"{path.relative_to(ROOT)}: {(result.stderr or 'node --check failed').strip().splitlines()[-1]}")

# --------------------------------------------------------------------------
section("3-7. HTML pages")
html_files = sorted(p for p in ROOT.rglob("*.html") if "node_modules" not in p.parts)


class TagAudit(HTMLParser):
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
            "meta", "param", "source", "track", "wbr"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[str] = []
        self.problems: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        if not self.stack:
            self.problems.append(f"stray </{tag}> with nothing open")
        elif self.stack[-1] == tag:
            self.stack.pop()
        elif tag in self.stack:
            while self.stack and self.stack[-1] != tag:
                self.problems.append(f"<{self.stack.pop()}> never closed (found </{tag}>)")
            if self.stack:
                self.stack.pop()
        else:
            self.problems.append(f"stray </{tag}> (innermost open: <{self.stack[-1]}>)")

    def report(self) -> list[str]:
        for tag in reversed(self.stack):
            self.problems.append(f"<{tag}> never closed")
        return self.problems


for page in html_files:
    text = page.read_text(encoding="utf-8")
    rel = page.relative_to(ROOT)

    # ---- 3. local links resolve ----
    refs = []
    for attr, value in re.findall(r"""(href|src)\s*=\s*["']([^"']+)["']""", text, re.I):
        value = value.strip()
        if not value or REMOTE.match(value):
            continue
        refs.append((attr, value))

    missing = []
    for attr, value in refs:
        target = (page.parent / value.split("?")[0].split("#")[0]).resolve()
        if not target.exists():
            missing.append(f"{attr}={value}")
    if missing:
        fail(f"{rel}: missing local file(s): {', '.join(sorted(set(missing)))}")
    else:
        ok(f"{rel}: {len(refs)} local link(s) all resolve")

    # ---- 4. anchors ----
    ids = set(re.findall(r"""id\s*=\s*["']([^"']+)["']""", text))
    anchors = [v[1:] for _, v in refs if v.startswith("#") and len(v) > 1]
    bad = sorted({a for a in anchors if a not in ids})
    if bad:
        fail(f"{rel}: anchor(s) with no matching id: {', '.join(bad)}")
    elif anchors:
        ok(f"{rel}: {len(anchors)} in-page anchor(s) resolve")

    # ---- 5. script/DOM contract ----
    classes = set()
    for cls in re.findall(r"""class\s*=\s*["']([^"']+)["']""", text):
        classes.update(cls.split())

    for script in sorted({(page.parent / v).resolve() for _, v in refs if v.endswith(".js")}):
        source = script.read_text(encoding="utf-8")
        problems = []
        for id_ref, selector in CONTRACT.findall(source):
            if id_ref:
                if id_ref not in ids:
                    problems.append(f"#{id_ref}")
            elif selector:
                for part in re.findall(r"\.([\w-]+)", selector):
                    if part not in classes:
                        problems.append(selector)
                        break
        if problems:
            fail(f"{rel} <-> {script.name}: queries element(s) not in the page: "
                 + ", ".join(sorted(set(problems))))
        else:
            ok(f"{rel} <-> {script.name}: every DOM lookup resolves")

    # ---- 6. CSS coverage ----
    for css in sorted({(page.parent / v).resolve() for _, v in refs if v.endswith(".css")}):
        source = css.read_text(encoding="utf-8")
        unstyled = sorted(
            c for c in classes if c and not re.search(r"\." + re.escape(c) + r"(?![\w-])", source)
        )
        if unstyled:
            fail(f"{rel} <-> {css.name}: class(es) with no CSS rule: {', '.join(unstyled)}")
        else:
            ok(f"{rel} <-> {css.name}: all {len(classes)} class(es) have rules")

    # ---- 7. tag balance ----
    audit = TagAudit()
    audit.feed(text)
    problems = audit.report()
    if problems:
        fail(f"{rel}: " + "; ".join(dict.fromkeys(problems)))
    else:
        ok(f"{rel}: tags balanced")

# --------------------------------------------------------------------------
section("8. CSS sanity")


def strip_comments(css: str) -> str:
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


for css in sorted(ROOT.rglob("*.css")):
    if "node_modules" in css.parts:
        continue
    source = strip_comments(css.read_text(encoding="utf-8"))
    rel = css.relative_to(ROOT)
    depth = 0
    for ch in source:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                break
    if depth != 0:
        fail(f"{rel}: unbalanced braces ({depth:+d})")
    else:
        ok(f"{rel}: braces balanced")

# The hidden attribute must win over display rules, or toggled UI pieces
# (loading spinner, eye icons, field errors) stay visible when they shouldn't.
for css in sorted(ROOT.rglob("*.css")):
    if "node_modules" in css.parts:
        continue
    source = css.read_text(encoding="utf-8")
    if re.search(r"\[\s*hidden\s*\]\s*\{[^}]*display\s*:\s*none\s*!important", source, re.S):
        ok(f"{css.relative_to(ROOT)}: [hidden] rule wins over display rules")
    else:
        fail(f"{css.relative_to(ROOT)}: no [hidden] {{ display: none !important }} rule — toggled elements may stay visible")

# --------------------------------------------------------------------------
section("9. JSON config files")
for cfg in sorted(ROOT.rglob("*.json")):
    if "node_modules" in cfg.parts:
        continue
    try:
        json.loads(cfg.read_text(encoding="utf-8"))
        ok(f"{cfg.relative_to(ROOT)} is valid JSON")
    except json.JSONDecodeError as exc:
        fail(f"{cfg.relative_to(ROOT)} invalid JSON: {exc}")

# --------------------------------------------------------------------------
print("\n" + "=" * 62)
if failures:
    print(f"{len(failures)} FAILURE(S), {ok_count} passed")
    for f in failures:
        print(f"  - {f}")
    sys.exit(1)
print(f"ALL CHECKS PASSED ({ok_count})")

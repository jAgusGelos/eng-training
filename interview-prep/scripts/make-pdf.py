#!/usr/bin/env python3
"""
Builds a printable study PDF from the same Q&A JSON that drives the videos.

One page per question: the question, the one-line answer, the talking points,
the code snippet (syntax highlighted) and the trade-off — so the PDF and the
narration never drift apart.

Usage: python3 scripts/make-pdf.py
"""

from __future__ import annotations

import html
import json
import re
import subprocess
import shutil
import sys
from pathlib import Path

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name, TextLexer

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
OUT = ROOT / "out"

LEXERS = {
    "js": "javascript", "ts": "typescript", "tsx": "tsx", "jsx": "jsx",
    "sql": "sql", "json": "json", "bash": "bash",
}


def code_html(code: str, lang: str) -> str:
    try:
        lexer = get_lexer_by_name(LEXERS.get(lang, lang))
    except Exception:  # noqa: BLE001 - unknown language must never break the build
        lexer = TextLexer()
    return highlight(code, lexer, HtmlFormatter(nowrap=False, cssclass="hl"))


def esc(s: str) -> str:
    """Escape, then render `inline code` spans (the copy uses markdown backticks)."""
    out = html.escape(s, quote=False)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", out)


CSS = """
@page { size: A4; margin: 16mm 14mm 16mm 14mm; }
* { box-sizing: border-box; }
body {
  font-family: "Inter", "Ubuntu Sans", "DejaVu Sans", system-ui, sans-serif;
  font-size: 10.2pt; line-height: 1.5; color: #16202e; margin: 0;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
code, pre { font-family: "JetBrains Mono", "Ubuntu Sans Mono", "DejaVu Sans Mono", monospace; }

/* cover */
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center;
         break-after: page; }
.cover h1 { font-size: 40pt; margin: 0 0 6mm; letter-spacing: -0.02em; line-height: 1.05; }
.cover .sub { font-size: 13pt; color: #55637a; margin-bottom: 14mm; }
.cover .meta { font-size: 10pt; color: #7a8698; border-top: 2px solid #16202e;
               padding-top: 4mm; }
.cover .topics { margin-top: 10mm; font-size: 11pt; line-height: 2; }
.cover .dot { display: inline-block; width: 9px; height: 9px; border-radius: 2px;
              margin-right: 8px; vertical-align: middle; }

/* toc */
.toc { break-after: page; }
.toc h2 { font-size: 20pt; margin: 0 0 6mm; }
.toc .group { margin-bottom: 6mm; break-inside: avoid; }
.toc .gt { font-weight: 700; font-size: 11pt; margin-bottom: 2mm;
           text-transform: uppercase; letter-spacing: 0.08em; }
.toc ol { margin: 0; padding-left: 0; list-style: none; column-count: 2;
          column-gap: 8mm; }
.toc li { font-size: 9pt; color: #3d4a5c; margin-bottom: 1mm;
          break-inside: avoid; }

/* topic divider */
.divider { height: 240mm; display: flex; flex-direction: column;
           justify-content: center; break-before: page; break-after: page; }
.divider .n { font-size: 12pt; letter-spacing: 0.3em; text-transform: uppercase;
              color: #8a95a6; margin-bottom: 6mm; }
.divider h2 { font-size: 46pt; margin: 0; letter-spacing: -0.03em; }
.divider .rule { height: 5px; width: 60mm; margin: 8mm 0; }
.divider .count { font-size: 12pt; color: #55637a; }

/* question */
.q { break-before: page; }
.q .head { display: flex; justify-content: space-between; align-items: baseline;
           border-bottom: 1px solid #dde3ec; padding-bottom: 2mm; margin-bottom: 4mm;
           font-size: 8.5pt; letter-spacing: 0.12em; text-transform: uppercase;
           color: #7a8698; }
.q h3 { font-size: 15pt; line-height: 1.28; margin: 0 0 3.5mm; letter-spacing: -0.01em; }
.q .headline { font-size: 11pt; font-weight: 600; padding: 2.5mm 0 2.5mm 4mm;
               margin-bottom: 4mm; break-inside: avoid; }
.idea { padding: 2mm 0 3mm 4mm; margin-bottom: 4mm; break-inside: avoid; }
.idea .lab { font-weight: 800; font-size: 7.5pt; letter-spacing: 0.18em;
             display: block; margin-bottom: 1.2mm; }
.idea strong { font-size: 11.5pt; font-weight: 600; }
.q ul { margin: 0 0 4mm; padding-left: 5mm; }
.q li { margin-bottom: 2.2mm; break-inside: avoid; }
.q li strong { font-weight: 600; }
.q .say { display: block; color: #4a5769; font-size: 9.2pt; margin-top: 0.8mm; }
.tradeoff { margin-top: 4mm; padding: 3mm 4mm; border-radius: 2mm; font-size: 9.6pt;
            break-inside: avoid; }
.tradeoff .lab { font-weight: 800; font-size: 8pt; letter-spacing: 0.16em;
                 display: block; margin-bottom: 1.2mm; }
.codewrap { margin: 0 0 4mm; break-inside: avoid; }
.codewrap .lab { font-size: 7.5pt; letter-spacing: 0.16em; text-transform: uppercase;
                 color: #8a95a6; margin-bottom: 1.5mm; }
pre.hl-wrap { background: #f6f8fb; border: 1px solid #e2e8f1; border-radius: 2mm;
              padding: 3mm 4mm; margin: 0; font-size: 8.3pt; line-height: 1.45;
              overflow: hidden; white-space: pre-wrap; word-break: break-word; }
.hl { margin: 0; }
:not(pre) > code { background: #eef2f8; border: 1px solid #e0e6ef; border-radius: 3px;
                   padding: 0 3px; font-size: 0.9em; }
"""


def build_html() -> str:
    cfg = json.loads((CONTENT / "topics.json").read_text())
    topics = sorted(cfg["topics"], key=lambda t: t["order"])

    loaded = []
    for t in topics:
        qs: list[dict] = []
        for part in t["parts"]:
            f = CONTENT / f"{part}.json"
            if f.exists():
                qs.extend(json.loads(f.read_text())["questions"])
        if qs:
            loaded.append((t, sorted(qs, key=lambda q: q["n"])))

    total = sum(len(q) for _, q in loaded)
    parts: list[str] = [
        "<style>", CSS, HtmlFormatter().get_style_defs(".hl"), "</style>",
    ]

    # cover
    dots = "".join(
        f'<div><span class="dot" style="background:{t["accent"]}"></span>'
        f'{esc(t["title"])} <span style="color:#8a95a6">· {len(q)} questions</span></div>'
        for t, q in loaded
    )
    parts.append(f"""
    <section class="cover">
      <h1>Senior Engineer<br>Interview Prep</h1>
      <div class="sub">{total} questions and answers, at real interview depth.</div>
      <div class="topics">{dots}</div>
      <div class="meta">Agus · JavaScript · TypeScript · SQL · NoSQL · Databases ·
        React · NestJS · Fundamentals &amp; Systems</div>
    </section>""")

    # table of contents
    toc = ['<section class="toc"><h2>Contents</h2>']
    for t, qs in loaded:
        toc.append(f'<div class="group"><div class="gt" style="color:{t["accent"]}">'
                   f'{esc(t["title"])}</div><ol>')
        for q in qs:
            toc.append(f'<li><b>{q["n"]:02d}.</b> {esc(q["tag"])} — {esc(q["question"])}</li>')
        toc.append("</ol></div>")
    toc.append("</section>")
    parts.append("".join(toc))

    # body
    for t, qs in loaded:
        accent = t["accent"]
        parts.append(f"""
        <section class="divider">
          <div class="n">Part {t['order']}</div>
          <h2 style="color:{accent}">{esc(t['title'])}</h2>
          <div class="rule" style="background:{accent}"></div>
          <div class="count">{len(qs)} senior interview questions</div>
        </section>""")

        for q in qs:
            body = [
                '<section class="q">',
                f'<div class="head"><span>{esc(t["title"])} · {esc(q["tag"])}</span>'
                f'<span>{q["n"]:02d} / {len(qs)}</span></div>',
                f'<h3>{esc(q["question"])}</h3>',
            ]
            if q.get("intuition"):
                body.append(
                    f'<div class="idea" style="border-left:3px solid {accent}">'
                    f'<span class="lab" style="color:{t["accentDark"]}">THE IDEA</span>'
                    f'<strong>{esc(q["intuition"]["line"])}</strong>'
                    f'<span class="say">{esc(q["intuition"]["say"])}</span></div>'
                )
            body += [
                f'<div class="headline" style="border-left:3px solid {accent};'
                f'color:{t["accentDark"]}">{esc(q["headline"])}</div>',
                "<ul>",
            ]
            for p in q["points"]:
                body.append(f'<li><strong>{esc(p["point"])}</strong>'
                            f'<span class="say">{esc(p["say"])}</span></li>')
            body.append("</ul>")

            if q.get("code"):
                body.append(
                    f'<div class="codewrap"><div class="lab">{esc(q["code"]["lang"])}</div>'
                    f'<pre class="hl-wrap">{code_html(q["code"]["content"], q["code"]["lang"])}</pre>'
                    f'<div class="say" style="margin-top:1.5mm">{esc(q["code"]["say"])}</div></div>'
                )
            if q.get("tradeoff"):
                body.append(
                    f'<div class="tradeoff" style="background:{accent}14;'
                    f'border:1px solid {accent}55">'
                    f'<span class="lab" style="color:{t["accentDark"]}">TRADE-OFF</span>'
                    f'<strong>{esc(q["tradeoff"]["point"])}</strong>'
                    f'<span class="say">{esc(q["tradeoff"]["say"])}</span></div>'
                )
            body.append("</section>")
            parts.append("".join(body))

    return ("<!doctype html><html><head><meta charset='utf-8'>"
            "<title>Senior Engineer Interview Prep</title>"
            + "".join(parts) + "</body></html>")


def main() -> int:
    chrome = next((c for c in ("google-chrome", "chromium", "chromium-browser")
                   if shutil.which(c)), None)
    if not chrome:
        print("no chrome found for PDF rendering", file=sys.stderr)
        return 1

    OUT.mkdir(exist_ok=True)
    html_path = OUT / "interview-prep.html"
    html_path.write_text(build_html())

    pdf_path = OUT / "senior-interview-prep.pdf"
    subprocess.run([
        chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--no-pdf-header-footer", "--virtual-time-budget=20000",
        f"--print-to-pdf={pdf_path}", html_path.as_uri(),
    ], check=True, capture_output=True)

    print(f"✓ {pdf_path.relative_to(ROOT)}  ({pdf_path.stat().st_size/1e6:.1f} MB)")
    print(f"  html: {html_path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

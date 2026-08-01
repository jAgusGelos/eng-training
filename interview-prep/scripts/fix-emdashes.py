#!/usr/bin/env python3
"""
Removes em-dashes from all Q&A copy, replacing them with the punctuation the
sentence actually needs. Em-dashes read as AI-generated text, so they are
banned from anything written for Agus.

Rules, in order:
  1. A matched pair inside one sentence is a parenthetical -> commas.
  2. " — and/but/or/so/which/because ..." continues the clause -> comma.
  3. Otherwise the dash introduces an explanation -> colon,
     unless the sentence already has a colon, in which case a comma reads better.

Usage: python3 scripts/fix-emdashes.py [--dry-run]
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"

# Words that continue the clause rather than introducing an explanation.
CONTINUATIONS = (
    "and", "but", "or", "so", "which", "because", "yet", "though", "while",
    "not", "no", "never", "always", "usually", "often", "then", "plus", "same",
)


def fix(text: str) -> str:
    if "—" not in text:
        return text

    # Rule 1: a matched pair in one sentence is a parenthetical.
    # Only treat as a pair when both dashes sit inside the same sentence.
    def pair(m: re.Match[str]) -> str:
        return f", {m.group(1)}, "

    text = re.sub(r"\s—\s([^—.!?]{1,80}?)\s—\s", pair, text)

    # Rules 2 and 3, left to right.
    out: list[str] = []
    rest = text
    while "—" in rest:
        before, _, after = rest.partition("—")
        tail = after.lstrip()
        first = re.match(r"[A-Za-z']+", tail)
        word = first.group(0).lower() if first else ""

        # Does the current sentence already contain a colon?
        sentence_start = max(
            before.rfind(". "), before.rfind("? "), before.rfind("! ")
        )
        current = before[sentence_start + 1 :] if sentence_start >= 0 else before

        if word in CONTINUATIONS or ":" in current:
            sep = ", "
        else:
            sep = ": "

        out.append(before.rstrip() + sep)
        rest = tail

    out.append(rest)
    result = "".join(out)

    # Tidy artefacts: double punctuation and spacing.
    result = re.sub(r",\s*,", ",", result)
    result = re.sub(r":\s*:", ":", result)
    result = re.sub(r"\s+([,.:;!?])", r"\1", result)
    result = re.sub(r"  +", " ", result)
    return result


def walk(node):
    """Recursively fix every string in the loaded JSON."""
    if isinstance(node, str):
        return fix(node)
    if isinstance(node, list):
        return [walk(x) for x in node]
    if isinstance(node, dict):
        return {k: walk(v) for k, v in node.items()}
    return node


def main() -> int:
    dry = "--dry-run" in sys.argv
    total_before = 0

    for path in sorted(CONTENT.glob("*.json")):
        if path.name == "build.json":
            continue
        raw = path.read_text()
        total_before += raw.count("—")
        data = json.loads(raw)
        fixed = walk(data)
        out = json.dumps(fixed, indent=2, ensure_ascii=False) + "\n"
        remaining = out.count("—")
        if not dry:
            path.write_text(out)
        print(f"  {path.name:22s} {raw.count('—'):4d} -> {remaining}")

    print(f"\n{'Would remove' if dry else 'Removed'} {total_before} em-dashes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

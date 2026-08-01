#!/usr/bin/env python3
"""
TTS pipeline for the senior interview prep videos.

Reads the Q&A JSON files in content/, synthesizes one audio segment per
narration beat with edge-tts, stitches them together with natural pauses, and
writes a timeline so the video can reveal each bullet exactly when it is spoken.

Idempotent: already-rendered segments are skipped, so it is safe to re-run.

Usage:
    MoneyPrinterTurbo/.venv/bin/python scripts/tts.py [--only javascript] [--concurrency 8]
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
from dataclasses import dataclass, asdict
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
AUDIO = ROOT / "audio"

# Pause (seconds) inserted AFTER a segment of each kind. Tuned so the narration
# breathes without dead air when listening in the background.
PAUSE_AFTER = {
    "question": 0.75,
    "intuition": 0.70,
    "headline": 0.55,
    "point": 0.40,
    "code": 0.55,
    "tradeoff": 1.10,
}

DEFAULT_RATE = "+6%"  # slightly brisk; keeps a 140-question video listenable


@dataclass
class Segment:
    kind: str      # question | headline | point | code | tradeoff
    index: int     # position within its kind (0 for singletons, i for points)
    text: str      # what the TTS says
    start: float = 0.0
    end: float = 0.0   # end of speech (pause starts here)
    stop: float = 0.0  # end of speech + pause


def ffprobe_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def segments_for(q: dict) -> list[Segment]:
    """Turn one Q&A into the ordered list of narration beats."""
    segs: list[Segment] = [
        Segment("question", 0, f"Question {q['n']}. {q['question']}"),
    ]
    if q.get("intuition"):
        segs.append(Segment("intuition", 0, q["intuition"]["say"]))
    segs.append(Segment("headline", 0, q["headline"]))
    for i, p in enumerate(q["points"]):
        segs.append(Segment("point", i, p["say"]))
    if q.get("code"):
        segs.append(Segment("code", 0, q["code"]["say"]))
    if q.get("tradeoff"):
        segs.append(Segment("tradeoff", 0, q["tradeoff"]["say"]))
    return segs


async def synth(text: str, out: Path, voice: str, rate: str, sem: asyncio.Semaphore) -> None:
    """Synthesize one segment, with retries — edge-tts occasionally drops a socket."""
    last_err: Exception | None = None
    for attempt in range(4):
        try:
            async with sem:
                tmp = out.with_suffix(".part")
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(str(tmp))
                if tmp.stat().st_size < 512:
                    raise RuntimeError(f"suspiciously small audio ({tmp.stat().st_size}B)")
                tmp.replace(out)
                return
        except Exception as e:  # noqa: BLE001 - retry any transient failure
            last_err = e
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"TTS failed after retries for {out.name}: {last_err}")


def stitch(qdir: Path, segs: list[Segment], silences: dict[float, Path]) -> float:
    """Concatenate segment audio + pauses into one file; fills in segment timings."""
    listfile = qdir / "concat.txt"
    lines, cursor = [], 0.0
    for s in segs:
        seg_path = qdir / f"{s.kind}-{s.index}.mp3"
        dur = ffprobe_duration(seg_path)
        s.start, s.end = cursor, cursor + dur
        lines.append(f"file '{seg_path.as_posix()}'")
        cursor = s.end

        pause = PAUSE_AFTER.get(s.kind, 0.4)
        lines.append(f"file '{silences[pause].as_posix()}'")
        cursor += pause
        s.stop = cursor

    listfile.write_text("\n".join(lines) + "\n")
    full = qdir / "full.m4a"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
         "-i", str(listfile), "-ac", "2", "-ar", "48000", "-c:a", "aac", "-b:a", "128k",
         str(full)],
        check=True,
    )
    return ffprobe_duration(full)


def ensure_silences(paths: dict[float, Path]) -> None:
    for dur, path in paths.items():
        if path.exists():
            continue
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
             "-i", "anullsrc=r=24000:cl=mono", "-t", str(dur), "-c:a", "libmp3lame",
             "-q:a", "9", str(path)],
            check=True,
        )


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="only build this topic slug")
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--force", action="store_true", help="re-synthesize existing segments")
    args = ap.parse_args()

    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        print("ffmpeg/ffprobe not found on PATH", file=sys.stderr)
        return 1

    cfg = json.loads((CONTENT / "topics.json").read_text())
    voice, rate = cfg["voice"], DEFAULT_RATE

    AUDIO.mkdir(exist_ok=True)
    sil_dir = AUDIO / "_silence"
    sil_dir.mkdir(exist_ok=True)
    silences = {d: sil_dir / f"{d}.mp3" for d in set(PAUSE_AFTER.values())}
    ensure_silences(silences)

    sem = asyncio.Semaphore(args.concurrency)
    build: dict = {"voice": voice, "rate": rate, "topics": []}

    for topic in cfg["topics"]:
        if args.only and topic["slug"] != args.only:
            continue

        questions: list[dict] = []
        for part in topic["parts"]:
            f = CONTENT / f"{part}.json"
            if not f.exists():
                print(f"  ! missing {f.name}, skipping", file=sys.stderr)
                continue
            questions.extend(json.loads(f.read_text())["questions"])
        if not questions:
            continue
        questions.sort(key=lambda q: q["n"])

        print(f"\n[{topic['slug']}] {len(questions)} questions")
        built = []
        for q in questions:
            qdir = AUDIO / topic["slug"] / q["id"]
            qdir.mkdir(parents=True, exist_ok=True)
            segs = segments_for(q)

            todo = [s for s in segs
                    if args.force or not (qdir / f"{s.kind}-{s.index}.mp3").exists()]
            if todo:
                await asyncio.gather(*[
                    synth(s.text, qdir / f"{s.kind}-{s.index}.mp3", voice, rate, sem)
                    for s in todo
                ])

            total = stitch(qdir, segs, silences)
            built.append({
                "id": q["id"],
                "n": q["n"],
                "duration": round(total, 3),
                "audio": str((qdir / "full.m4a").relative_to(ROOT)),
                "segments": [
                    {k: (round(v, 3) if isinstance(v, float) else v)
                     for k, v in asdict(s).items() if k != "text"}
                    for s in segs
                ],
            })
            print(f"  {q['id']}  {total:6.1f}s  {q['tag']}")

        topic_total = sum(b["duration"] for b in built)
        build["topics"].append({**topic, "questions": built,
                                "duration": round(topic_total, 3)})
        print(f"  -> {topic['slug']}: {topic_total/60:.1f} min")

    out = CONTENT / "build.json"
    # Merge with any previously built topics so --only does not wipe the rest.
    if out.exists() and args.only:
        prev = json.loads(out.read_text())
        keep = [t for t in prev.get("topics", [])
                if t["slug"] not in {t2["slug"] for t2 in build["topics"]}]
        build["topics"] = sorted(build["topics"] + keep, key=lambda t: t["order"])
    out.write_text(json.dumps(build, indent=2))

    grand = sum(t["duration"] for t in build["topics"])
    print(f"\nTotal: {grand/60:.1f} min across {len(build['topics'])} topics")
    print(f"Wrote {out.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))

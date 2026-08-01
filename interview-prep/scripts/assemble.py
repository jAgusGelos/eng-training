#!/usr/bin/env python3
"""
Assembles the final videos from the rendered stills + narration audio.

Each still is held for exactly as long as its narration beat, so bullets light
up in sync with the voice. Produces one video per topic plus the concatenated
"everything" video, both with embedded chapter markers so any question can be
jumped to directly.

Usage: python3 scripts/assemble.py [--only javascript] [--skip-master]
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
STILLS = ROOT / "out" / "stills"
OUT = ROOT / "out"
WORK = OUT / "work"

FPS = 24
CARD_SECONDS = 4.0


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def probe(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def silence(seconds: float, path: Path) -> Path:
    """A silent AAC clip with the exact same parameters as the narration."""
    if not path.exists():
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
             "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{seconds}",
             "-c:a", "aac", "-b:a", "128k", str(path)])
    return path


def build_topic(topic: dict, copy_by_id: dict) -> tuple[Path, list[tuple[float, float, str]]]:
    """Render one topic video. Returns (video path, chapter list)."""
    slug = topic["slug"]
    work = WORK / slug
    work.mkdir(parents=True, exist_ok=True)
    stills = STILLS / slug

    card_audio = silence(CARD_SECONDS, work / "card-silence.m4a")

    img_lines: list[str] = []
    audio_lines: list[str] = [f"file '{card_audio.as_posix()}'"]
    chapters: list[tuple[float, float, str]] = []

    # topic title card
    card_png = stills / "_card.png"
    img_lines += [f"file '{card_png.as_posix()}'", f"duration {CARD_SECONDS:.3f}"]
    cursor = CARD_SECONDS

    for built in topic["questions"]:
        q = copy_by_id[built["id"]]
        audio = ROOT / built["audio"]
        real = probe(audio)
        audio_lines.append(f"file '{audio.as_posix()}'")

        segs = built["segments"]
        durs = [s["stop"] - s["start"] for s in segs]
        # Absorb AAC container padding into the last beat so audio and video
        # never drift across 140 concatenated questions.
        drift = real - sum(durs)
        durs[-1] += drift

        start = cursor
        for i, d in enumerate(durs):
            png = stills / f"{built['id']}-{i:02d}.png"
            if not png.exists():
                raise FileNotFoundError(f"missing still {png}")
            img_lines += [f"file '{png.as_posix()}'", f"duration {max(d, 0.05):.3f}"]
            cursor += max(d, 0.05)

        chapters.append((start, cursor, f"{topic['title']} {built['n']:02d} — {q['tag']}"))

    # concat demuxer needs the final image repeated for its duration to stick
    img_lines.append(img_lines[-2])

    imglist = work / "images.txt"
    imglist.write_text("\n".join(img_lines) + "\n")
    audlist = work / "audio.txt"
    audlist.write_text("\n".join(audio_lines) + "\n")

    topic_audio = work / "audio.m4a"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
         "-i", str(audlist), "-c", "copy", str(topic_audio)])

    video = OUT / f"{topic['order']:02d}-{slug}.mp4"
    print(f"  encoding {video.name} ({cursor/60:.1f} min)…")
    run([
        "ffmpeg", "-y", "-loglevel", "error", "-stats",
        "-f", "concat", "-safe", "0", "-i", str(imglist),
        "-i", str(topic_audio),
        "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage",
        "-crf", "23", "-pix_fmt", "yuv420p", "-r", str(FPS), "-g", str(FPS * 2),
        "-c:a", "copy", "-movflags", "+faststart", "-shortest",
        str(video),
    ])
    return video, chapters


def write_chapters(chapters: list[tuple[float, float, str]], path: Path) -> None:
    lines = [";FFMETADATA1"]
    for start, end, title in chapters:
        safe = title.replace("=", "-").replace(";", ",").replace("#", "")
        lines += ["[CHAPTER]", "TIMEBASE=1/1000",
                  f"START={int(start*1000)}", f"END={int(end*1000)}", f"title={safe}"]
    path.write_text("\n".join(lines) + "\n")


def hhmmss(t: float) -> str:
    h, rem = divmod(int(t), 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    ap.add_argument("--skip-master", action="store_true")
    args = ap.parse_args()

    build = json.loads((CONTENT / "build.json").read_text())
    cfg = json.loads((CONTENT / "topics.json").read_text())
    OUT.mkdir(exist_ok=True)
    WORK.mkdir(exist_ok=True)

    copy_by_id: dict = {}
    for t in cfg["topics"]:
        for part in t["parts"]:
            f = CONTENT / f"{part}.json"
            if f.exists():
                for q in json.loads(f.read_text())["questions"]:
                    copy_by_id[q["id"]] = q

    made: list[tuple[Path, list, dict]] = []
    for topic in sorted(build["topics"], key=lambda t: t["order"]):
        if args.only and topic["slug"] != args.only:
            continue
        print(f"\n[{topic['slug']}]")
        video, chapters = build_topic(topic, copy_by_id)

        meta = WORK / f"{topic['slug']}-chapters.txt"
        write_chapters(chapters, meta)
        tagged = video.with_name(video.stem + "-ch.mp4")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-i", str(meta),
             "-map_metadata", "1", "-c", "copy", str(tagged)])
        tagged.replace(video)
        made.append((video, chapters, topic))
        print(f"  ✓ {video.name}  {probe(video)/60:.1f} min")

    if args.skip_master or args.only:
        return 0

    # ---- master video ----
    print("\n[master]")
    master_list = WORK / "master.txt"
    master_list.write_text("\n".join(f"file '{v.as_posix()}'" for v, _, _ in made) + "\n")
    master = OUT / "00-ALL-senior-interview-prep.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-stats", "-f", "concat", "-safe", "0",
         "-i", str(master_list), "-c", "copy", "-movflags", "+faststart", str(master)])

    # shift each topic's chapters by where that topic starts in the master
    all_ch: list[tuple[float, float, str]] = []
    offset = 0.0
    yt_lines: list[str] = []
    for video, chapters, topic in made:
        yt_lines.append(f"{hhmmss(offset)} ▸ {topic['title'].upper()}")
        for start, end, title in chapters:
            all_ch.append((start + offset, end + offset, title))
            yt_lines.append(f"{hhmmss(start + offset)} {title}")
        offset += probe(video)

    meta = WORK / "master-chapters.txt"
    write_chapters(all_ch, meta)
    tagged = master.with_name("master-ch.mp4")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(master), "-i", str(meta),
         "-map_metadata", "1", "-c", "copy", str(tagged)])
    tagged.replace(master)

    (OUT / "chapters.txt").write_text("\n".join(yt_lines) + "\n")
    total = probe(master)
    print(f"\n✓ {master.name}")
    print(f"  {total/3600:.2f} h · {len(all_ch)} questions · {master.stat().st_size/1e6:.0f} MB")
    print(f"  chapter list: out/chapters.txt")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

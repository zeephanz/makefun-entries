#!/usr/bin/env python3
"""On Strike at One Percent — single judged line, written to /output/entry.txt."""
import os
from pathlib import Path

LINE = "I'm not dying, I'm on strike: 1%, no flashlight, no hotspot, and yes, I saw the group chat. Tell my charger I tried."
MAX_CHARS = 140

def main() -> None:
    if not 1 <= len(LINE) <= MAX_CHARS:
        raise SystemExit(f"line is {len(LINE)} chars, gate is 1..{MAX_CHARS}")
    if LINE != LINE.strip() or "\n" in LINE or "\r" in LINE:
        raise SystemExit("entry must be one trimmed line")
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE, encoding="utf-8")  # exact judged text: no trailing newline byte

if __name__ == "__main__":
    main()

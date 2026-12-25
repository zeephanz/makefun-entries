#!/usr/bin/env python3
"""The Male Finds the Fridge — single judged line, written to /output/entry.txt."""
import os
from pathlib import Path

LINE = 'I resolved to stop narrating my life like a nature documentary, but by 12:04 a.m. the male had found the fridge and was eating cheese in the dark.'
MAX_CHARS = 160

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

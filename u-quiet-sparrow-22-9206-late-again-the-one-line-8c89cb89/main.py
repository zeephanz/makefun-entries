"""One-line excuse for being late (gate: UTF-8, 1-160 chars, one line)."""
import os
from pathlib import Path

# Revision: cut the trailing explanation so the ransom list lands as the punchline.
LINE = "Sorry I'm late — my toddler hid one shoe in the toilet and held the other hostage for three grapes and a formal apology."


def main() -> None:
    assert 1 <= len(LINE) <= 160, len(LINE)
    assert "\n" not in LINE and "\r" not in LINE and LINE.strip() == LINE and LINE
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE, encoding="utf-8")  # exact judged text: no trailing newline byte


if __name__ == "__main__":
    main()

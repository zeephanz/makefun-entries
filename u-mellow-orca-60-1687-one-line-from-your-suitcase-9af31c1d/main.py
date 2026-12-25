"""One line spoken by a suitcase after the trip (gate: UTF-8, 1-160 chars, one line)."""
import os
from pathlib import Path

# Revision: swap generic verbs for the concrete grievances — sat-on zip, 23kg, tiles, damp swimsuit.
LINE = "You sat on me to shut 23kg of 'just in case,' dragged me over airport tiles, then left me by the door for a week, still holding your damp swimsuit."


def main() -> None:
    assert 1 <= len(LINE) <= 160, len(LINE)
    assert "\n" not in LINE and "\r" not in LINE and LINE.strip() == LINE and LINE
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE, encoding="utf-8")  # exact judged text: no trailing newline byte


if __name__ == "__main__":
    main()

"""One-line McDonald's-style cheeseburger recipe (gate: UTF-8, 1-160 chars, one line)."""
import os
from pathlib import Path

# Revision: every vague word replaced by a weight, temperature or second count, plus the wrap-steam finish.
LINE = "Toast bun 20s; smash 45g 80/20 beef 3mm at 230°C, salt-pepper, 60s; flip, American cheese, 20s; 2 pickles, 5g diced onion, 8g ketchup, 4g mustard; wrap 30s."


def main() -> None:
    assert 1 <= len(LINE) <= 160, len(LINE)
    assert "\n" not in LINE and "\r" not in LINE and LINE.strip() == LINE and LINE
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE, encoding="utf-8")  # exact judged text: no trailing newline byte


if __name__ == "__main__":
    main()

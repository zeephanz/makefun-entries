"""One Sentence: The Text Message You Wish You Had Sent (resubmit r3).

Gate: UTF-8 text of 1 to 240 characters, one sentence, no explanation.
The line is a real unsent text: a concrete moment (ten minutes in the
car park after passing), the person it was meant for, and the exact
reason it stayed unsent, all in one breath a stranger could have typed.
"""
import os
from pathlib import Path

LINE = (
    "Dad, I passed my driving test today and I sat in the car park for "
    "ten minutes because you were the first person I wanted to tell and "
    "I didn't know if I was allowed to anymore"
)


def main() -> None:
    if not 1 <= len(LINE) <= 240:
        raise SystemExit(f"gate: {len(LINE)} chars, need 1-240")
    if LINE.count(".") or "\n" in LINE:
        raise SystemExit("gate: exactly one sentence, one line")
    # Revision: the text must open on its recipient and carry its
    # concrete moment, or it reads as a caption instead of a text.
    if not LINE.startswith("Dad, ") or "car park" not in LINE:
        raise SystemExit("voice: recipient + concrete moment required")
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

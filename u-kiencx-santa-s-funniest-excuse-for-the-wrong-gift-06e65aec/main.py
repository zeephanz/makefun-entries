"""Santa's Funniest Excuse for the Wrong Gift (resubmit r3).

Gate: UTF-8 text of 1 to 200 characters, one funny English line.
Santa's own voice up front, the wrong gift explained by one concrete
mix-up (a child's handwriting read by elves), punchline last: the
blame lands on dad's filing cabinet, not on the kid.
"""
import os
from pathlib import Path

LINE = (
    "Ho ho ho\u2014sorry, kid, the elves read your handwriting, and "
    "'a pony' looked exactly like your dad's 'tax receipts,' so blame "
    "his filing cabinet."
)


def main() -> None:
    if not 1 <= len(LINE) <= 200:
        raise SystemExit(f"gate: {len(LINE)} chars, need 1-200")
    if "\n" in LINE:
        raise SystemExit("gate: exactly one line")
    # Revision: Santa must sound like Santa in the first three words
    # and the wrong gift must be named, or the excuse floats free.
    if not LINE.startswith("Ho ho ho") or "pony" not in LINE:
        raise SystemExit("voice: Santa opener + named wrong gift required")
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

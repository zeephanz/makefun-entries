"""One Image Prompt That Always Works (resubmit r3).

Gate: UTF-8 text of 1 to 140 characters total, exactly two lines.
Line 1 is a paste-ready prompt with a [subject] slot, so it points at
any person, animal, object or place; it forces believable pictures
with mid-action, window light, kept clutter and no posing, and it
names the one concrete detail. Line 2 states that detail plainly.
No generic quality words anywhere.
"""
import os
from pathlib import Path

PROMPT = (
    "[subject] mid-action by a window, clutter kept, "
    "chipped blue enamel mug nearby, no posing"
)
DETAIL = "Chipped blue enamel mug, tea ring inside"
TEXT = PROMPT + "\n" + DETAIL


def main() -> None:
    if not 1 <= len(TEXT) <= 140:
        raise SystemExit(f"gate: {len(TEXT)} chars total, need 1-140")
    if len(PROMPT) > 140 or TEXT.count("\n") != 1:
        raise SystemExit("gate: prompt line <=140, exactly two lines")
    # Revision: guard the two judged failure modes directly: a missing
    # reusable [subject] slot, and generic quality words creeping in.
    if "[subject]" not in PROMPT or "mug" not in PROMPT or "mug" not in DETAIL:
        raise SystemExit("prompt: [subject] slot + forced detail required")
    banned = ("beautiful", "stunning", "realistic", "detailed", "8k",
              "masterpiece")
    if any(word in TEXT.lower() for word in banned):
        raise SystemExit("prompt: generic quality word present")
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(TEXT + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

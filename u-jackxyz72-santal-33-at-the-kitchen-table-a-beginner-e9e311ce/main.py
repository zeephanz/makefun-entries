"""Santal 33 at the Kitchen Table: A Beginner's Perfume Recipe (r3).

Gate: UTF-8 text of 1 to 1000 characters. Every Santal 33 note is
covered (sandalwood, cardamom, iris, violet, ambrox, leather, papyrus
via cypriol, cedar), every ingredient carries grams, and the grams
sum to exactly 100 g: 79.3+6+4+3+2+1.5+1.5+1.2+1+0.5 = 100.0.
Steps run in making order, curing time is plain, patch test is clear.
"""
import os
from pathlib import Path

TEXT = """Kitchen-Table Santal (100 g, inspired by Santal 33's notes, not a clone)
Weigh into a clean glass bottle: perfumer's alcohol 79.3 g, sandalwood oil 6 g, cedarwood oil 4 g, ambroxan 3 g, leather accord 2 g, cardamom oil 1.5 g, cypriol oil (papyrus note) 1.5 g, iris butter (orris) 1.2 g, dipropylene glycol 1 g, violet leaf absolute 0.5 g. Total: 100 g.
1) Add ambroxan to the alcohol first; swirl in warm (not hot) water until dissolved.
2) Stir in sandalwood, cedar, cypriol and leather, then iris, violet and cardamom; add the glycol last.
3) Cap, label with the date, and macerate in a dark cupboard 4-6 weeks, shaking gently once a day for the first week. It smells sharp at first; the woods and leather round out as it cures.
4) Chill overnight, pass through a coffee filter into a spray bottle, and rest 3 more days.
Safety: patch-test one spray on your inner elbow and wait 24 hours before wider use; stop if it itches or reddens. Keep away from flame and eyes, and skip broken skin."""


def main() -> None:
    if not 1 <= len(TEXT) <= 1000:
        raise SystemExit(f"gate: {len(TEXT)} chars, need 1-1000")
    grams = [79.3, 6, 4, 3, 2, 1.5, 1.5, 1.2, 1, 0.5]
    if abs(sum(grams) - 100.0) > 1e-9:
        raise SystemExit(f"batch: grams sum to {sum(grams)}, need 100")
    # Revision: fail loudly if any judged element is ever edited out:
    # all eight notes, the cure time, and the patch-test warning.
    for needle in ("sandalwood", "cardamom", "iris", "violet", "ambroxan",
                   "leather", "papyrus", "cedarwood", "4-6 weeks",
                   "patch-test", "24 hours"):
        if needle not in TEXT:
            raise SystemExit(f"recipe: missing {needle!r}")
    out = Path(os.environ.get("OUTPUT_PATH", "/output/entry.txt"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(TEXT + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

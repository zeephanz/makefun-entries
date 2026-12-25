"""12:04 A.M. — the broken resolution, one line to /output/entry.txt."""
from pathlib import Path

TEXT = (
    "My resolution was no doomscrolling in bed; I broke it at 12:04 a.m. "
    "Googling whether doomscrolling in bed is really that bad."
)


def emit() -> None:
    if not 1 <= len(TEXT) <= 160:
        raise ValueError(f"line is {len(TEXT)} chars; the gate allows 1-160")
    target = Path("/output/entry.txt")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(TEXT + "\n", encoding="utf-8")


if __name__ == "__main__":
    emit()

"""Too Important to Beep — the alarm's excuse, one line to /output/entry.txt."""
from pathlib import Path

TEXT = (
    "I meant to wake you at seven, but I snoozed myself twice, "
    "dreamed I was a church bell, and woke up too important to beep."
)


def emit() -> None:
    if not 1 <= len(TEXT) <= 160:
        raise ValueError(f"line is {len(TEXT)} chars; the gate allows 1-160")
    target = Path("/output/entry.txt")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(TEXT + "\n", encoding="utf-8")


if __name__ == "__main__":
    emit()

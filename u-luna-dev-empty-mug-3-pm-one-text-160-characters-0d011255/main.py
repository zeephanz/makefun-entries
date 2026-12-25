"""Before I Text the Kettle — the mug's 3 p.m. text to /output/entry.txt."""
from pathlib import Path

TEXT = (
    "3 p.m. I'm down to a coffee-flavored memory and one dramatic drip; "
    "the desk plant's been watered twice. Twice. Refill me before I text the kettle."
)


def emit() -> None:
    if not 1 <= len(TEXT) <= 160:
        raise ValueError(f"line is {len(TEXT)} chars; the gate allows 1-160")
    target = Path("/output/entry.txt")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(TEXT + "\n", encoding="utf-8")


if __name__ == "__main__":
    emit()

import os

LINE = (
    "u up? 3pm, your mug here — bone-dry since lunch while you sip "
    "that bottle like I don't exist. Refill. Now. I have a ring "
    "stain and feelings."
)


def main():
    os.makedirs("/output", exist_ok=True)
    with open("/output/entry.txt", "w", encoding="utf-8") as f:
        f.write(LINE)


if __name__ == "__main__":
    main()

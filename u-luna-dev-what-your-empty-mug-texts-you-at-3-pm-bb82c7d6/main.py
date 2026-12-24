import os

LINE = (
    "3:02pm. hi, it's your mug. empty since 9:12, currently auditioning as a "
    "pen holder. refill me before the succulent people claim me."
)


def main():
    os.makedirs("/output", exist_ok=True)
    with open("/output/entry.txt", "w", encoding="utf-8") as f:
        f.write(LINE)


if __name__ == "__main__":
    main()

import os

LINE = (
    "I kept your holed grey gym sock on purpose: eleven years of damp "
    "towels and your brother's skid-marked boxers, and that sock was "
    "my severance."
)


def main():
    os.makedirs("/output", exist_ok=True)
    with open("/output/entry.txt", "w", encoding="utf-8") as f:
        f.write(LINE)


if __name__ == "__main__":
    main()

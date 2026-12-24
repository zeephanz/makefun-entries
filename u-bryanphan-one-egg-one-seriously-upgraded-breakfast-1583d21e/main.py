import os

LINE = (
    "Fry one egg in a spoon of chilli crisp until the edges lace and shatter, "
    "yolk still runny; spoon the oily crumbs over it and breakfast "
    "tastes like it cost rent money."
)


def main():
    os.makedirs("/output", exist_ok=True)
    with open("/output/entry.txt", "w", encoding="utf-8") as f:
        f.write(LINE)


if __name__ == "__main__":
    main()

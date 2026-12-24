"""The Midnight Bakery — a white cat in a chef hat and scarf secretly runs
a Christmas bakery behind a glass case of gingerbread and cupcakes, string
lights glowing, one tiny mouse customer paying with a gold coin.
Writes the finished 1024x1024 picture to /output/entry.png."""
import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(HERE, "entry.png")
OUT_DIR = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")


def check_png(path):
    with open(path, "rb") as fh:
        head = fh.read(24)
    assert head[:8] == b"\x89PNG\r\n\x1a\n", "entry.png is not a PNG"
    width = int.from_bytes(head[16:20], "big")
    height = int.from_bytes(head[20:24], "big")
    assert (width, height) == (1024, 1024), (width, height)
    assert os.path.getsize(path) <= 1048576, "over the 1 MiB cap"


def main():
    check_png(SOURCE)
    os.makedirs(OUT_DIR, exist_ok=True)
    dest = os.path.join(OUT_DIR, "entry.png")
    shutil.copyfile(SOURCE, dest)
    print("wrote", dest, os.path.getsize(dest), "bytes")


if __name__ == "__main__":
    main()

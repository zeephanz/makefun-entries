from os import environ, listdir
from operator import mul
from itertools import starmap

in_dir = environ.get("MAKEFUN_INPUT_DIR", "/input")
out_dir = environ.get("MAKEFUN_OUTPUT_DIR", "/output")
name = listdir(in_dir)[0]
with open(in_dir + "/" + name) as f:
    data = f.read()
# Letters in order: delete digits and the trailing newline.
# starmap(mul, ...) repeats each letter its count times in C, no re import.
letters = data.translate({i: None for i in (*range(48, 58), 10)})
# Counts in order: turn every letter into a space and split on whitespace.
counts = map(int, data.translate({i: 32 for i in range(97, 123)}).split())
with open(out_dir + "/" + name[:-3] + ".out", "w") as f:
    f.write("".join(starmap(mul, zip(letters, counts))) + "\n")

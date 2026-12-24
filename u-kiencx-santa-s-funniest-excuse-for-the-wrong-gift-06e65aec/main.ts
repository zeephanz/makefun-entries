// The Raccoon in Quality Control — Santa explains the wrong gift.
import { mkdirSync, writeFileSync } from "node:fs";

const santasWrongGiftExcuse: string =
  "Sorry — the elf who reads wish lists retired, his replacement is a raccoon, and 'pony' somehow became this garden gnome.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", santasWrongGiftExcuse, "utf8");

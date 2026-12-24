import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "Toast soft plain bun, smash-sear 45g thin beef patty, salt, flip, melt American cheese; add 2 pickles, diced onion, ketchup, mustard; wrap 1 min to steam.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

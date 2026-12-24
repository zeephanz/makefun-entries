import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "Plan Bambi, Santa's backup reindeer: packed since November, hoping Rudolph calls in sick.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

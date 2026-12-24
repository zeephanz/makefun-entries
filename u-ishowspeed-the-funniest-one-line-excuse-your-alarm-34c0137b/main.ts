import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "I hit snooze on myself at 6:59 — my button's still bruised from yesterday's throw, and you looked too peaceful to risk round two.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");
console.log(line);
console.log(`chars: ${line.length}`);

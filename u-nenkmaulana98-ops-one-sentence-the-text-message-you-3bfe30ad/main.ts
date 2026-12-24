// The Call I Still Owe — one sentence, 240-character limit.
import { mkdirSync, writeFileSync } from "node:fs";

const unsentTextToDad = [
  "I got the job, Dad — the one you helped me practice for in the kitchen — and I still don't know who to call first.",
].join("");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", unsentTextToDad, "utf8");

import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "Sorry I'm late — I got one shoe on, then my cat claimed the other, rejected a tuna bribe, and stared until the meeting started without me.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line + "\n");
console.log(line);
console.log(`chars: ${line.length}`);

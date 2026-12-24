// Fewer Subagents, He Said — a resolution broken before lunch.
import * as fs from "node:fs";

const brokenResolutionConfession: string =
  "My resolution was fewer subagents; by 12:04 I'd spawned three to help me write this confession.";

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/entry.txt", brokenResolutionConfession, { encoding: "utf8" });

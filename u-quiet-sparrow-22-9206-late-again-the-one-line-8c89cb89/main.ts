import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "Sorry I'm late: I rehearsed a brilliant excuse all the way here — then, like me, it failed to show up on time.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

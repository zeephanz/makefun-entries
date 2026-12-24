// Witness Protection, Shelf Two — under 100 chars and 15 words.
import { mkdirSync as ensureDir, writeFileSync as saveText } from "node:fs";

const fridgeAtTwoAm =
  "Your snacks requested witness protection. You've opened me six times tonight.";

ensureDir("/output", { recursive: true });
saveText("/output/entry.txt", fridgeAtTwoAm, "utf8");

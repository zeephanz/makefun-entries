import { mkdirSync, writeFileSync } from "node:fs";

const entry = [
  "[subject] where it belongs, eye-level 35mm, soft side light, plain background, dented tin cup front-left",
  "Forced detail: dented tin cup",
].join("\n");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");

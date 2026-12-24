// I Choose Drama — the phone's excuse at one percent.
import { mkdirSync, writeFileSync } from "node:fs";

function phoneExcuse(): string {
  return "I warned you at 20%, you filmed the sunset at 5% — at 1%, I choose drama.";
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", phoneExcuse(), "utf8");

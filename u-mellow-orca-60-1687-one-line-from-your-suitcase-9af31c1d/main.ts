import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "Great trip. You sat on me to zip, dragged me home on one wheel, then left me by the door a week, still sealed around your dirty laundry.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line + "\n", "utf8");
console.log(line);
console.log(`chars: ${line.length}`);

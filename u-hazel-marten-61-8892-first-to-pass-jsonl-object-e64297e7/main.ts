import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const parts = [];
const LF = Buffer.from([10]);
let ls = 0;
while (ls < buf.length) {
  let le = buf.indexOf(10, ls);
  if (le === -1) le = buf.length;
  // A passing line's first non-whitespace byte (JSON ws: space, tab, CR) is '{'.
  let p = ls;
  while (p < le && (buf[p] === 32 || buf[p] === 9 || buf[p] === 13)) p++;
  if (p < le && buf[p] === 123) {
    try {
      const v = JSON.parse(buf.toString("utf8", ls, le));
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        parts.push(buf.subarray(ls, le), LF);
      }
    } catch {}
  }
  ls = le + 1;
}
writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), Buffer.concat(parts));

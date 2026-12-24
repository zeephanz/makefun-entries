import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const answers = [];
let d1 = new Int32Array(8192);
let d2 = new Int32Array(8192);
// Longest palindromic substring length in buf[s..e), Manacher's algorithm.
function longest(s, e) {
  const n = e - s;
  if (n < 2) return n;
  if (n > d1.length) { d1 = new Int32Array(n); d2 = new Int32Array(n); }
  let best = 1, l = 0, r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && buf[s + i - k] === buf[s + i + k]) k++;
    d1[i] = k--;
    if (2 * k + 1 > best) best = 2 * k + 1;
    if (i + k > r) { l = i - k; r = i + k; }
  }
  l = 0; r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && buf[s + i - k - 1] === buf[s + i + k]) k++;
    d2[i] = k--;
    if (2 * k + 2 > best) best = 2 * k + 2;
    if (i + k > r) { l = i - k - 1; r = i + k; }
  }
  return best;
}
let ls = 0;
while (ls < buf.length) {
  let le = buf.indexOf(10, ls);
  if (le === -1) le = buf.length;
  answers.push(longest(ls, le));
  ls = le + 1;
}
writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"),
  answers.length ? answers.join("\n") + "\n" : "");

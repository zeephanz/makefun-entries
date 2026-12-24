import { readFileSync, writeFileSync, readdirSync } from "node:fs";
// Packed calling-code table: bit L set = national length L allowed; bit 15 = trunk 0.
const A2 = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,34560,0,0,0,0,0,0,33280,0,0,1024,33280,33536,33280,512,0,0,0,0,4032,33280,33280,0,0,34304,256,33664,256,512,36800,0,33536,1024,0,0,35840,512,0,0,0,34560,33280,0,0,34560,256,33536,0,0,0,0,0,0,0,0,0,0,0,0,0,0,34304,34560,0,34304,0,35840,0,0,0,33792,33792,34304,0,33280,0,0,0,0,0];
const T3 = {212:33280,234:34048,254:33280,351:512,353:33664,380:33280,420:512,852:256,886:33536,966:33280,971:33536,972:33536};
const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
let cap = buf.length * 2 + 65536;
let out = Buffer.allocUnsafe(cap);
let o = 0;
const d = new Uint8Array(80);
// Extension tail starting at p, line ends at e (exclusive): marker, blanks, 1-6 digits, blanks.
function tailOk(p, e) {
  let q;
  const c = buf[p];
  if (c === 35) q = p + 1;
  else if (c === 120 || c === 88) q = p + 1;
  else {
    // markers ext / ext. / extension, letters in any case: e x t then end, dot, or ension
    const lo = (i) => { const b = buf[p + i]; return b >= 65 && b <= 90 ? b + 32 : b; };
    if (p + 3 > e || lo(0) !== 101 || lo(1) !== 120 || lo(2) !== 116) return false;
    if (p + 9 <= e && lo(3) === 101 && lo(4) === 110 && lo(5) === 115 && lo(6) === 105 && lo(7) === 111 && lo(8) === 110) q = p + 9;
    else if (p + 3 < e && buf[p + 3] === 46) q = p + 4;
    else q = p + 3;
  }
  while (q < e && (buf[q] === 32 || buf[q] === 9)) q++;
  let cnt = 0;
  while (q < e && buf[q] >= 48 && buf[q] <= 57) { q++; cnt++; }
  if (cnt < 1 || cnt > 6) return false;
  while (q < e && (buf[q] === 32 || buf[q] === 9)) q++;
  return q === e;
}
let ls = 0;
const N = buf.length;
while (ls < N) {
  let le = buf.indexOf(10, ls);
  if (le === -1) le = N;
  let e = le;
  if (e > ls && buf[e - 1] === 13) e--;
  // single pass over number part
  let n = 0, plus = 0, bad = 0, p = ls;
  for (; p < e; p++) {
    const c = buf[p];
    if (c >= 48 && c <= 57) d[n++] = c - 48;
    else if (c === 43) { if (plus || n) bad = 1; plus = 1; }
    else if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) {}
    else if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 35) break;
    else bad = 1;
  }
  if (p < e && !tailOk(p, e)) bad = 1;
  if (o + 24 > cap) { const nb = Buffer.allocUnsafe(cap * 2); out.copy(nb, 0, 0, o); out = nb; cap *= 2; }
  let done = 0;
  if (!bad && n) {
    let s = -1; // start of calling code in d; -2 = NANP done below
    if (plus) s = 0;
    else if (n >= 2 && d[0] === 0 && d[1] === 0) s = 2;
    else if (n >= 3 && d[0] === 0 && d[1] === 1 && d[2] === 1) s = 3;
    else if (d[0] === 0) s = -1;
    else if (n === 10 && d[0] >= 2) s = -2;
    else s = 0;
    if (s === -2) {
      out[o++] = 43; out[o++] = 49;
      for (let i = 0; i < 10; i++) out[o++] = d[i] + 48;
      out[o++] = 10; done = 1;
    } else if (s >= 0 && n - s >= 2) {
      let code, cl, meta;
      if (d[s] === 1) { code = 1; cl = 1; meta = 1024; }
      else if (d[s] !== 0 && (meta = A2[code = d[s] * 10 + d[s + 1]])) cl = 2;
      else if (d[s] !== 0 && n - s >= 3 && (meta = T3[code = d[s] * 100 + d[s + 1] * 10 + d[s + 2]])) cl = 3;
      if (meta) {
        let ns = s + cl;
        if ((meta & 32768) && ns < n && d[ns] === 0) ns++;
        const nl = n - ns;
        if (nl >= 6 && nl <= 11 && (meta >> nl & 1) &&
            (code === 39 || d[ns] !== 0) && (code !== 1 || d[ns] >= 2)) {
          out[o++] = 43;
          for (let i = s; i < s + cl; i++) out[o++] = d[i] + 48;
          for (let i = ns; i < n; i++) out[o++] = d[i] + 48;
          out[o++] = 10; done = 1;
        }
      }
    }
  }
  if (!done) {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  }
  ls = le + 1;
}
writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), out.subarray(0, o));

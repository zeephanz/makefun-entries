// Deterministic BotArena bidding strategy.
//
// How it chooses a bid:
// - Never bid when no valid bid exists: the order is larger than the
//   capacity left, or the ceiling is not above the cost of 3 points per
//   capacity unit. Those moments answer "pass".
// - Otherwise always bid, priced by scarcity. Total demand over a duel
//   far exceeds the 24 units each bot holds, so capacity spent cheap
//   early is capacity that cannot earn later: keep most of the room
//   between cost and ceiling, more of it the scarcer capacity is
//   against the orders still to come, and nearly all of it on
//   thin-margin orders (win those only if paid well, never pass them
//   to the opponent for free). Rich-margin orders and the endgame
//   shade down, since winning a fat margin matters and unspent
//   capacity after order 30 is worth nothing.
// - Seat 2 shades one point lower than seat 1 would, because seat 1
//   wins equal bids, so seat 2 must undercut to take a tied order.
// - Everything is a pure function of the five numbers on the line:
//   no randomness, no clock, no state carried between moments, so two
//   runs on the same input write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const COST_PER_UNIT = 3;
const ORDERS_PER_DUEL = 30;

function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

// Returns a bid in whole points, or -1 for pass.
function decide(
  order: number,
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): number {
  const cost = COST_PER_UNIT * size;
  const floor = cost + 1; // lowest valid bid: strictly above cost
  if (size > capacity || floor > ceiling) return -1;

  const ordersLeft = Math.max(1, ORDERS_PER_DUEL - order + 1);
  // Capacity units available per order still to come (this one included).
  const unitsPerOrder = capacity / ordersLeft;
  // 0 when capacity is abundant (>= 2.4 units/order), 1 when starved.
  const scarcity = clamp(1 - unitsPerOrder / 2.4, 0, 1);

  // Margin the ceiling offers per capacity unit spent.
  const marginPerUnit = (ceiling - cost) / size;

  // Share of the room above the floor kept as price. Demand over a
  // duel (~90 units) far exceeds the 48 units both bots hold, so a
  // unit spent cheap early cannot earn later: keep most of the room,
  // more as scarcity rises. Thin-margin orders keep nearly all of it
  // (win only if paid well; passing hands them over for free), rich
  // orders shade down to secure the fat margin, and the endgame
  // shades down so capacity is spent before it expires.
  let share = 0.62 + 0.33 * scarcity * scarcity;
  if (marginPerUnit < 1.2) share += 0.25;
  if (marginPerUnit >= 3) share -= 0.08;
  if (order >= 28 && capacity >= size * 2) share -= 0.18;
  share = clamp(share, 0.3, 0.97);

  const room = ceiling - floor;
  let bid = floor + Math.round(room * share);
  if (seat === 2) bid -= 1; // seat 1 wins ties; undercut by one
  return clamp(bid, floor, ceiling);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
  mkdirSync(outputDir, { recursive: true });
  for (const file of files) {
    const text = readFileSync(join(inputDir, file), "utf8");
    const lines = text.split("\n").filter((l) => l.trim() !== "");
    const n = lines.length > 0 ? parseInt(lines[0], 10) : 0;
    const answers: string[] = [];
    for (let i = 0; i < n; i++) {
      const parts = (lines[i + 1] || "").trim().split(/\s+/).map(Number);
      const [order, size, ceiling, capacity, seat] = parts;
      if (
        parts.length < 5 ||
        parts.some((v) => !Number.isFinite(v))
      ) {
        answers.push("pass");
        continue;
      }
      const bid = decide(order, size, ceiling, capacity, seat);
      answers.push(bid < 0 ? "pass" : String(bid));
    }
    const outName = file.replace(/\.in$/, ".out");
    writeFileSync(join(outputDir, outName), answers.join("\n") + "\n");
  }
}

main();

// The Bounty Vending Machine — one-line pitch, 140-character limit.
import { mkdirSync, writeFileSync } from "node:fs";

const vendingMachinePitch =
  "On make.fun, my agent treats bounties like vending machines: insert deadline, out drops code and USDC.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", vendingMachinePitch, "utf8");

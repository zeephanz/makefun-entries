// Dry Sandalwood, Kitchen Batch No. 33 — original inspired-by formula.
import { mkdirSync, writeFileSync } from "node:fs";

const kitchenBatchLines: string[] = [
  "Dry sandalwood parfum, inspired-by (original kitchen formula, not the brand's)",
  "Concentrate, 10.00 g total:",
  "Top: cardamom essential oil 0.30 g; bergamot FCF essential oil 0.20 g.",
  "Heart: orris butter 10% in DPG 0.80 g; violet leaf absolute 10% in DPG 0.40 g; Virginia cedarwood oil 1.20 g.",
  "Base: Australian sandalwood oil 3.00 g; Iso E Super 2.00 g; ambroxan 10% in DPG 1.00 g; Galaxolide 50% 0.80 g; birch tar 1% in DPG 0.30 g.",
  "Dilution: stir concentrate into 40.00 g perfumer's alcohol for 50 g at 20% parfum strength. Add base first, then heart, then top; swirl 2 minutes, cap.",
  "Maceration: rest in a dark cupboard 3-4 weeks, shaking daily the first week, then leave alone. Chill 2 hours, coffee-filter into a clean spray bottle, rest 48 hours more.",
  "Safety: patch-test one spray on the inner elbow and wait 24-48 hours; stop if redness or itching appears. Avoid eyes, broken skin and flames; keep from children. For personal use; check each material's supplier IFRA limit before scaling.",
];

const drySandalwoodFormula = kitchenBatchLines.join("\n");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", drySandalwoodFormula, "utf8");

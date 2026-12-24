import { mkdirSync, writeFileSync } from "node:fs";

const entry = `Kitchen-Table Santal (inspired by Santal 33 notes, not Le Labo's formula)
100g batch. Buy 10% accords ready-made in DPG:
Sandalwood oil 6.0g; iris accord 10% 5.0g; leather accord 10% 2.0g; cedarwood oil 3.0g; violet accord 10% 1.5g; papyrus accord 10% 1.0g; ambroxide (ambrox) 10% 1.0g; cardamom oil 0.5g; perfumer's alcohol (95% ethanol) 80.0g. Total 100.0g.
1) Weigh all but the alcohol into a clean glass bottle on a 0.1g scale, taring between additions; swirl to blend.
2) Add the alcohol in 2-3 pours, swirling each time; cap tightly.
3) Macerate/cure 4 weeks in a cool dark cupboard, shaking gently daily in week 1, then weekly. Sniff a paper strip meanwhile; the sandalwood, iris and leather soften and meld.
4) Decant into a spray bottle; label date + ingredients.
Patch test: dab a little on inner elbow; wait 24 hours. If red, itchy or burning, wash off, do not use. Keep from eyes, broken skin, children and flame/heat; alcohol is flammable.`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");

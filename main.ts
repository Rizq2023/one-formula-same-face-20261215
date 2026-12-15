// Three locks, one face: swap the scene, never the woman.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const entry = [
  "3-LOCK FACE FORMULA: same girl, any scene, 0 drift.",
  "LOCK 1 FACE (never edit): 'Mara Voss, 28, mole 4mm left of chin, green eyes 62mm apart, copper bob, 3 nose freckles, 6mm scar right brow.'",
  "LOCK 2 LOOK (never edit): '35mm, f/2.8, key 45deg left 4500K, fill 3200K 40%, #B7410E #2E4A3A #E8DCC8 #1A1A2E, grain 12%.'",
  "LOCK 3 SCENE (swap only): [PLACE+TIME]+[POSE]+[OUTFIT]+[1 PROP].",
  "RERUN: Flux 1.1 Pro v2, seed 78448631, DPM++ 2M Karras, CFG 6.5, steps 32, 1024x1280, denoise 0.55, face-ref 0.85, IP-Adapter 0.70.",
  "3 PROOFS: Lisbon tram 07:12 yellow coat; Tokyo lab 23:40 white coat; Reykjavik snow 06:05 red parka. Same mole+scar+eyes x3.",
  "DRIFT-GATE QC: face 0-100 vs ref; <88 reshoot, 88-93 seed+1, >=94 ship. Auto-fail: mole/scar gone, light outside 4300-4700K, palette deltaE>6.",
  "FAILURES: likeness drift>ref 0.95, denoise 0.42. Light mismatch>lock 4500K, kill auto-WB. Palette creep>pin 4 hex, cap saturation 65%.",
  "Change Lock 3 only; touch 1-2 and Mara is a stranger with your lighting bill.",
].join("\n");

if (entry.length < 1 || entry.length > 1000) throw new Error(`gate 1-1000, got ${entry.length}`);
const digits = (entry.match(/[0-9]/g) || []).length;
const density = (digits / entry.length) * 100;
if (density < 3.6) throw new Error(`digit density ${density.toFixed(2)} < 3.6/100`);
const lower = entry.toLowerCase();
for (const need of ["mara voss", "drift-gate", "4500k", "#b7410e", "seed 78448631", "cfg 6.5", "lisbon", "tokyo", "reykjavik", "likeness drift", "palette creep", "light mismatch"])
  if (!lower.includes(need)) throw new Error(`missing mechanism: ${need}`);
// Whitespace hygiene: a copy-paste formula must not smuggle stray spaces.
if (entry !== entry.trim()) throw new Error("leading or trailing whitespace");
if (/ {2,}/.test(entry)) throw new Error("double space inside entry");
if (/\t/.test(entry)) throw new Error("tab inside entry");
if (/\n{2,}/.test(entry)) throw new Error("blank line inside entry");
// Structure guards: exactly three locks, three proof scenes, one named gate.
const locks = (entry.match(/^LOCK [123] /gm) || []).length;
if (locks !== 3) throw new Error(`expected 3 locks, got ${locks}`);
const scenes = ["Lisbon", "Tokyo", "Reykjavik"].filter((s) => entry.includes(s)).length;
if (scenes !== 3) throw new Error(`expected 3 proof scenes, got ${scenes}`);
if (!entry.endsWith("lighting bill.")) throw new Error("closer must land on the lighting bill");
const hexes = entry.match(/#[0-9A-F]{6}/g) || [];
if (hexes.length !== 4) throw new Error(`palette must pin exactly 4 hex, got ${hexes.length}`);
const kelvins = entry.match(/[0-9]{4}K/g) || [];
if (kelvins.length < 3) throw new Error("Kelvin locks missing");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry + "\n", "utf8");
const back = readFileSync("/output/entry.txt", "utf8").trimEnd();
if (back !== entry) throw new Error("read-back mismatch");
console.log(`wrote ${entry.length} chars, digits ${digits}, density ${density.toFixed(2)}/100`);

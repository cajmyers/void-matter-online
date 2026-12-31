/** One-off maintainer script: regenerate **planet** JSON from the canonical tables in this file. Does not rewrite `anomalies.json` (that file includes player-facing `effect` text). */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataRoot = join(root, "data", "tiles");
mkdirSync(dataRoot, { recursive: true });

function slug(name) {
  return name
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const planets = [
  ["High metal", "Aethel-9", "cl", ["tc"], ["h3", "qp"]],
  ["High metal", "Vulkan's Forge", "y", ["tc", "h3"], ["pc", "qp"]],
  ["High metal", "Gorgon Prime", "ar", ["tc"], ["h3", "pc"]],
  ["High metal", "Caelum Mining Hub", "al", ["tc"], ["qp"]],
  ["High metal", "The Iron Ring", "cl", ["tc", "pc"], ["h3"]],
  ["High fuel", "Zephyrus Minor", "ar", ["h3"], ["tc", "qp"]],
  ["High fuel", "Kraken's Breath", "al", ["h3"], ["tc", "pc"]],
  ["High fuel", "Osiris-4", "cl", ["h3", "tc"], ["qp"]],
  ["High fuel", "Boreas Station", "y", ["h3"], ["tc", "pc"]],
  ["High fuel", "Neptunia Prime", "ar", ["h3", "pc"], ["tc"]],
  ["High component", "Nova Forge", "al", ["pc", "tc"], ["h3", "qp"]],
  ["High component", "Stallos Prime", "cl", ["pc"], ["tc", "h3"]],
  ["High component", "Ares Citadel", "ar", ["pc", "tc"], ["h3"]],
  ["High component", "Steelhold Alpha", "al", ["pc"], ["tc", "qp"]],
  ["High component", "Vanguard Station", "cl", ["pc", "h3"], ["tc"]],
  ["High tech", "Solaria Prime", "ar", ["qp"], ["tc", "h3"]],
  ["High tech", "Xanadu Core", "al", ["qp", "pc"], ["h3"]],
  ["High tech", "Apex Laboratories", "cl", ["qp"], ["pc"]],
  ["High tech", "Elysium Nexus", "ar", ["qp", "h3"], ["tc"]],
  ["High tech", "Chronos Research Outpost", "al", ["qp"], ["h3"]],
].map(([group, name, pattern, supply, demand]) => ({
  id: `planet-${slug(name)}`,
  name,
  group,
  pattern,
  supply,
  demand,
}));

writeFileSync(join(dataRoot, "planets.json"), `${JSON.stringify(planets, null, 2)}\n`);
console.log(`Wrote ${planets.length} planets to planets.json`);
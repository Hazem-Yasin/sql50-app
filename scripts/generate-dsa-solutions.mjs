// Reads algorithms/leetcode75/solutions/*.py and writes src/data/dsa-solutions.json
// (problem id -> tested Python source). The site shows exactly what the tests ran.
// Usage: node scripts/generate-dsa-solutions.mjs
import fs from "node:fs";
import path from "node:path";

const dir = "algorithms/leetcode75/solutions";
const marker = /^# problem: (\d+)\s*$/gm;
const solutions = {};

for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".py")).sort()) {
  const text = fs.readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
  const marks = [...text.matchAll(marker)];
  marks.forEach((mark, i) => {
    const id = Number(mark[1]);
    if (solutions[id]) throw new Error(`Duplicate Python solution for problem ${id}`);
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
    solutions[id] = text.slice(mark.index + mark[0].length, end).trim() + "\n";
  });
}

const official = JSON.parse(fs.readFileSync("src/data/leetcode75.json", "utf8"))
  .groups.flatMap((group) => group.problems.map((problem) => problem.id));
const missing = official.filter((id) => !solutions[id]);
const extra = Object.keys(solutions).map(Number).filter((id) => !official.includes(id));
if (missing.length || extra.length) {
  throw new Error(`Python solutions out of sync. Missing: [${missing}] Unexpected: [${extra}]`);
}

const ordered = Object.fromEntries(official.map((id) => [id, solutions[id]]));
fs.writeFileSync("src/data/dsa-solutions.json", JSON.stringify(ordered, null, 2) + "\n");
console.log(`Wrote ${official.length} Python solutions to src/data/dsa-solutions.json`);

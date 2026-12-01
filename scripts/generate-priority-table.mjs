// Regenerates the "Score of every topic" table in docs/ultralearning-roadmap.md
// straight from the live data, so the doc cannot drift from lib/ultralearning.
//
//   node scripts/generate-priority-table.mjs
//
// Run it again after any change to a topic's priority ratings, tier, prerequisites or effort hours.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { TOPICS } from "../lib/ultralearning/topics.ts";
import { topicPriority } from "../lib/ultralearning/priority.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const docPath = join(root, "docs/ultralearning-roadmap.md");

const rows = TOPICS.map((t) => {
  const r = topicPriority(t, TOPICS);
  const by = Object.fromEntries(r.breakdown.map((b) => [b.factor, b.rating]));
  return {
    tier: t.tier,
    id: t.id,
    score: Math.round(r.score),
    exact: r.score,
    relevance: by.relevance,
    frequency: by.frequency,
    impact: by.impact,
    dependency: r.dependency,
    difficulty: t.priority.difficulty,
    hours: t.effortHours,
    perHour: r.learningEfficiency,
  };
}).sort((a, b) => a.tier - b.tier || b.exact - a.exact);

const header =
  "| Tier | Topic id | Score | Relevance | Frequency | Impact | Dependency | Difficulty | Hours | Points per hour |\n" +
  "|---|---|---|---|---|---|---|---|---|---|\n";
const body = rows
  .map((r) => `| ${r.tier} | \`${r.id}\` | ${r.score} | ${r.relevance} | ${r.frequency} | ${r.impact} | ${r.dependency} | ${r.difficulty} | ${r.hours} | ${r.perHour.toFixed(1)} |`)
  .join("\n");
const table = header + body + "\n";

const mean = (tier) => {
  const xs = rows.filter((r) => r.tier === tier).map((r) => r.exact);
  return xs.reduce((a, b) => a + b, 0) / xs.length;
};
const means = [1, 2, 3, 4].map((t) => `Tier ${t}: ${mean(t).toFixed(1)}`).join(", ");

const doc = readFileSync(docPath, "utf8");
const start = "<!-- priority-table:start -->\n";
const end = "<!-- priority-table:end -->";
const s = doc.indexOf(start);
const e = doc.indexOf(end);
if (s === -1 || e === -1) throw new Error("Could not find the priority-table markers in the doc");
const next = doc.slice(0, s + start.length) + table + `\nMean score by tier: ${means}.\n` + doc.slice(e);
if (next === doc) console.log("The score table already matches the live data.");
else {
  writeFileSync(docPath, next);
  console.log("The score table was regenerated from the live data.");
}

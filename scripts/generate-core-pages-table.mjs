// Regenerates the page-level tables in section 7 of docs/ultralearning-roadmap.md straight from the live
// data (lib/ultralearning/core.ts, the page list and the reading minutes), so the doc cannot drift.
//
//   node scripts/generate-core-pages-table.mjs
//
// Run it again after a change to CORE_PAGES, to the pages of a module, or to the text of an essential page
// (the reading minutes come from the MDX files).

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { TOPICS } from "../lib/ultralearning/topics.ts";
import { CORE_PAGES, resolveCoreTopic } from "../lib/ultralearning/core.ts";
import { CONTENT_PAGES } from "../lib/reading-state.ts";
import { getReadingMinutes } from "../lib/reading-time.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
process.chdir(root); // getReadingMinutes reads content/ relative to the working directory
const docPath = join(root, "docs/ultralearning-roadmap.md");

const essential = TOPICS.filter((t) => t.tier <= 2).sort((a, b) => a.tier - b.tier || a.id.localeCompare(b.id));
const ids = new Set(essential.map((t) => t.id));
const minutes = {};
for (const p of CONTENT_PAGES) if (ids.has(p.dir)) minutes[p.href] = getReadingMinutes(p.dir, p.slug);

// The whole site, for the denominator. A Linux stage has no MDX file (its command sheet is code), so its
// reading time is not estimated and it is counted apart.
let siteMin = 0, noMdx = 0;
for (const p of CONTENT_PAGES) {
  if (existsSync(join(root, "content", p.dir, `${p.slug}.mdx`))) siteMin += getReadingMinutes(p.dir, p.slug);
  else noMdx++;
}

const hours = (min) => (min / 60).toFixed(1);
const rows = [];
let totalPages = 0, corePages = 0, totalMin = 0, coreMin = 0;
for (const t of essential) {
  const r = resolveCoreTopic(t.id, CONTENT_PAGES, minutes);
  if (!r) throw new Error(`No CORE_PAGES entry for ${t.id}`);
  totalPages += r.totalPages; corePages += r.core.length;
  totalMin += r.coreMinutes + r.otherMinutes; coreMin += r.coreMinutes;
  const scope = r.all ? `all ${r.totalPages} core` : `${r.core.length} of ${r.totalPages} core`;
  rows.push(`| ${t.tier} | \`${t.id}\` | ${scope} | ${r.coreMinutes} min | ${r.other.length === 0 ? "none" : `${r.other.length} pages, ${r.otherMinutes} min`} |`);
}

const table =
  "| Tier | Topic id | Core pages | Core reading time | Put off |\n|---|---|---|---|---|\n" + rows.join("\n") + "\n";

const lists = [];
for (const t of essential) {
  const r = resolveCoreTopic(t.id, CONTENT_PAGES, minutes);
  if (r.all) continue;
  lists.push(
    `#### \`${t.id}\`: ${r.core.length} core pages of ${r.totalPages}\n\n` +
      `${r.rule}\n\n` +
      `Core pages: ${r.core.map((p) => `\`${p.slug}\``).join(", ")}.\n\n` +
      `Put off (${r.other.length} pages, ${r.otherMinutes} min): ${r.other.map((p) => `\`${p.slug}\``).join(", ")}. ${r.skipNote}\n`,
  );
}

const sum =
  `The site has ${CONTENT_PAGES.length} content pages, about ${hours(siteMin)} h of reading (${noMdx} Linux pages have no MDX file, so their time is not counted). ` +
  `The ${essential.length} essential modules have ${totalPages} of those pages, about ${hours(totalMin)} h. ` +
  `The core pages are ${corePages} of them, about ${hours(coreMin)} h. ` +
  `That is ${Math.round((corePages / CONTENT_PAGES.length) * 100)}% of the pages and ${Math.round((coreMin / siteMin) * 100)}% of the reading time of the whole site. ` +
  `Reading time is words / 200 plus code lines / 20, the same estimate as the reading-time pill on each page. ` +
  `It does not include the drills or the quiz.\n`;

const block = `${sum}\n${table}\n${lists.join("\n")}`;

const doc = readFileSync(docPath, "utf8");
const start = "<!-- core-pages:start -->\n";
const end = "<!-- core-pages:end -->";
const s = doc.indexOf(start);
const e = doc.indexOf(end);
if (s === -1 || e === -1) throw new Error("Could not find the core-pages markers in the doc");
const next = doc.slice(0, s + start.length) + block + doc.slice(e);
if (next === doc) console.log("The core-pages tables already match the live data.");
else {
  writeFileSync(docPath, next);
  console.log("The core-pages tables were regenerated from the live data.");
}
console.log(sum.trim());
console.log("topics with a CORE_PAGES entry:", Object.keys(CORE_PAGES).length);

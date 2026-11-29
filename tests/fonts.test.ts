import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");

test("Sofia Sans loads as a variable font, so every heading weight (500, 600, 700) exists", () => {
  const config = layout.slice(layout.indexOf("Sofia_Sans({"), layout.indexOf("});", layout.indexOf("Sofia_Sans({")));
  assert.ok(config.includes('variable: "--font-sofia"'));
  assert.doesNotMatch(config, /weight:/, "a static weight list drops the weights it does not name");
});

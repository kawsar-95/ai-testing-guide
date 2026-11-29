import type { VisualDef } from "./defs.ts";

/** The text of the plugin bundle visual. The example plugin qa-toolkit is the one on the page. */
export const DEF: VisualDef = {
  id: "extend-plugin-bundle",
  title: { en: "A plugin bundles it all", bn: "একটা plugin সবকিছু একসাথে আনে" },
  promise: {
    en: "Install one plugin and see skills, agents, hooks and servers arrive together. Then try a short MCP tool name.",
    bn: "একটা plugin install করুন আর দেখুন skills, agents, hooks ও সার্ভার একসাথে আসে। তারপর ছোট MCP টুল নাম চেষ্টা করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Marketplace lists it", bn: "মার্কেটপ্লেস তালিকা দেয়" },
      body: {
        en: "A marketplace is a catalog, not a hosted store. Its marketplace.json lists plugins and where to get each one. Here it lists qa-toolkit, the example plugin of this page.",
        bn: "মার্কেটপ্লেস একটা catalog, hosted store নয়। এর marketplace.json plugin-গুলোর তালিকা দেয়। এখানে তালিকায় আছে qa-toolkit, এই পেজের উদাহরণ plugin।",
      },
      changed: [{ kind: "add", text: { en: "Catalog lists qa-toolkit", bn: "catalog-এ qa-toolkit আছে" } }],
    },
    {
      title: { en: "Review before install", bn: "install-এর আগে পড়ুন" },
      body: {
        en: "A plugin can run code as you. Read the Will install pane, then hooks/hooks.json and .mcp.json. Example numbers: 2 skills, 2 agents, 1 hooks file, 2 servers.",
        bn: "plugin আপনার হয়ে code চালাতে পারে। Will install pane পড়ুন, তারপর hooks/hooks.json ও .mcp.json। উদাহরণের সংখ্যা: 2 skill, 2 agent, 1 hooks ফাইল, 2 সার্ভার।",
      },
      changed: [{ kind: "add", text: { en: "7 components inside (example)", bn: "ভেতরে 7টি অংশ (উদাহরণ)" } }],
    },
    {
      title: { en: "One install, all parts", bn: "এক install, সব অংশ" },
      body: {
        en: "One install brings every part at once: skills, agents, hooks and MCP servers. The scope decides who gets it: user for you, project for everyone on the repository.",
        bn: "এক install-এ সব অংশ একসাথে আসে: skills, agents, hooks ও MCP সার্ভার। scope ঠিক করে কে পাবে: user মানে আপনি, project মানে repository-র সবাই।",
      },
      changed: [
        { kind: "add", text: { en: "All 7 components arrive", bn: "7টি অংশ একসাথে আসে" } },
        { kind: "add", text: { en: "Scope: project", bn: "স্কোপ: project" } },
      ],
    },
    {
      title: { en: "Skills get a prefix", bn: "স্কিলে প্রিফিক্স বসে" },
      body: {
        en: "A plugin skill runs with the plugin name in front. The manifest, plugin.json, gives the name. So find-bug runs as /qa-toolkit:find-bug.",
        bn: "plugin-এর skill চলে সামনে plugin-এর নাম নিয়ে। manifest, plugin.json, নামটা দেয়। তাই find-bug চলে /qa-toolkit:find-bug নামে।",
      },
      changed: [{ kind: "add", text: { en: "/qa-toolkit:find-bug", bn: "স্কিল /qa-toolkit:find-bug" } }],
    },
    {
      title: { en: "Hooks and servers load", bn: "হুক ও সার্ভার লোড হয়" },
      body: {
        en: "Plugin agents ignore hooks and mcpServers fields, so hooks sit in hooks/hooks.json and servers in .mcp.json. Claude Code runs them outside the sandbox. The server registers as plugin:qa-toolkit:atlassian.",
        bn: "plugin-এর agent hooks ও mcpServers field মানে না, তাই hooks থাকে hooks/hooks.json-এ আর সার্ভার .mcp.json-এ। Claude Code এগুলো sandbox-এর বাইরে চালায়। সার্ভার নথিভুক্ত হয় plugin:qa-toolkit:atlassian নামে।",
      },
      changed: [{ kind: "add", text: { en: "Server: plugin:qa-toolkit:atlassian", bn: "সার্ভার: plugin:qa-toolkit:atlassian" } }],
    },
    {
      title: { en: "Cost on every turn", bn: "প্রতি টার্নে খরচ" },
      body: {
        en: "An enabled plugin is part of every session, not only when you use it. The names and descriptions of its skills and agents are in context on each turn. Here that is 4 items.",
        bn: "চালু plugin প্রতিটা session-এর অংশ, শুধু ব্যবহারের সময় নয়। এর skills ও agents-এর নাম ও বিবরণ প্রতি টার্নে context-এ থাকে। এখানে সেটা 4টি।",
      },
      changed: [{ kind: "add", text: { en: "4 names in context each turn", bn: "প্রতি টার্নে 4টি নাম context-এ" } }],
    },
    {
      title: { en: "Use the full tool name", bn: "পুরো টুল নাম দিন" },
      body: {
        en: "Tools of a plugin server are named mcp__plugin_qa-toolkit_atlassian__<tool>. A plugin agent's tools field needs this full name. The short mcp__atlassian fails. Use the switch.",
        bn: "plugin সার্ভারের টুলের নাম mcp__plugin_qa-toolkit_atlassian__<tool>। plugin agent-এর tools field-এ এই পুরো নাম লাগে। ছোট mcp__atlassian ব্যর্থ হয়। সুইচ দিয়ে দেখুন।",
      },
      changed: [
        { kind: "change", text: { en: "Short name: tool not found", bn: "ছোট নাম: টুল পাওয়া যায়নি" } },
        { kind: "change", text: { en: "Full name: tool found", bn: "পুরো নাম: টুল পাওয়া গেছে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a plugin bundles", bn: "plugin কী কী একসাথে আনে" }, step: 2 },
    { text: { en: "Why skills have a name prefix", bn: "স্কিলের নামে প্রিফিক্স কেন" }, step: 3 },
    { text: { en: "What an enabled plugin costs each turn", bn: "চালু plugin প্রতি টার্নে কী খরচ করে" }, step: 5 },
    { text: { en: "The full MCP tool name in a plugin agent", bn: "plugin agent-এ MCP টুলের পুরো নাম" }, step: 6 },
  ],
  recap: {
    en: "One install adds skills, agents, hooks and servers together, and their names stay in context on every turn. In a plugin agent, use the full mcp__plugin_… tool name. The component count is from the page's example.",
    bn: "এক install-এ skills, agents, hooks ও সার্ভার একসাথে আসে, আর এদের নাম প্রতি টার্নে context-এ থাকে। plugin agent-এ পুরো mcp__plugin_… টুল নাম দিন। অংশের সংখ্যা পেজের উদাহরণ থেকে।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the "Which setting wins" visual. Values other than sonnet and opus are example values. */
export const DEF: VisualDef = {
  id: "configure-settings",
  title: { en: "Which setting wins", bn: "কোন সেটিং জেতে" },
  promise: {
    en: "Stack five levels, switch each one on or off, and see which model value Claude Code really uses.",
    bn: "পাঁচটা লেভেল সাজান, প্রতিটা চালু বা বন্ধ করুন, আর দেখুন Claude Code আসলে কোন model মান ব্যবহার করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Five levels stacked", bn: "পাঁচটা লেভেল সাজানো" },
      body: {
        en: "When two files set the same key, Claude Code uses the value from the highest level that sets it. The levels, highest first: managed, command line, project local, shared project, user.",
        bn: "দুটি ফাইল একই key set করলে Claude Code সবচেয়ে উঁচু লেভেলের মান নেয়। উঁচু থেকে নিচু: managed, কমান্ড লাইন, project local, shared project, user।",
      },
      changed: [{ kind: "add", text: { en: "Five levels, highest first", bn: "পাঁচটা লেভেল, উঁচু থেকে নিচু" } }],
    },
    {
      title: { en: "User sets a model", bn: "ব্যবহারকারী model দেয়" },
      body: {
        en: "The user file ~/.claude/settings.json sets the model key. No other level sets it, so this value wins. Example numbers: the value haiku is made up.",
        bn: "user ফাইল ~/.claude/settings.json model key set করে। আর কোনো লেভেল এটি set করে না, তাই এই মান জেতে। নমুনা মান: haiku একটা কল্পিত মান।",
      },
      changed: [{ kind: "add", text: { en: "User: model haiku", bn: "ব্যবহারকারী: model haiku" } }, { kind: "change", text: { en: "Winner: user", bn: "বিজয়ী: ব্যবহারকারী" } }],
    },
    {
      title: { en: "Shared beats user", bn: "শেয়ার্ড জেতে ব্যবহারকারীর উপর" },
      body: {
        en: "The team commits \"model\": \"sonnet\" in .claude/settings.json. Shared project is higher than user, so sonnet wins.",
        bn: "team .claude/settings.json-এ \"model\": \"sonnet\" commit করে। shared project, user-এর চেয়ে উঁচু, তাই sonnet জেতে।",
      },
      changed: [{ kind: "add", text: { en: "Shared project: sonnet", bn: "শেয়ার্ড প্রজেক্ট: sonnet" } }, { kind: "change", text: { en: "Winner: shared project", bn: "বিজয়ী: শেয়ার্ড প্রজেক্ট" } }],
    },
    {
      title: { en: "Local beats shared", bn: "লোকাল জেতে শেয়ার্ডের উপর" },
      body: {
        en: "You put \"model\": \"opus\" in .claude/settings.local.json. Project local is higher than shared project, so your sessions in this project use opus.",
        bn: "আপনি .claude/settings.local.json-এ \"model\": \"opus\" রাখেন। project local, shared project-এর চেয়ে উঁচু, তাই এই project-এ আপনার session opus ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Project local: opus", bn: "প্রজেক্ট লোকাল: opus" } }, { kind: "change", text: { en: "Winner: project local", bn: "বিজয়ী: প্রজেক্ট লোকাল" } }],
    },
    {
      title: { en: "Command line wins", bn: "কমান্ড লাইন জেতে" },
      body: {
        en: "claude --settings applies settings for one session. These keys sit above the user, project, and local files. Example numbers: the value opusplan is made up.",
        bn: "claude --settings এক session-এর জন্য settings দেয়। এই key user, project ও local ফাইলের উপরে থাকে। নমুনা মান: opusplan কল্পিত।",
      },
      changed: [{ kind: "add", text: { en: "--settings: opusplan", bn: "কমান্ড লাইন: opusplan" } }, { kind: "change", text: { en: "Winner: --settings", bn: "বিজয়ী: --settings" } }],
    },
    {
      title: { en: "Managed wins all", bn: "managed সবার উপরে" },
      body: {
        en: "Managed settings are the highest level. Nothing in your own files or in --settings overrides a managed key. Example numbers: the value haiku is made up.",
        bn: "managed settings সবচেয়ে উঁচু লেভেল। আপনার নিজের ফাইল বা --settings কোনো managed key বদলাতে পারে না। নমুনা মান: haiku কল্পিত।",
      },
      changed: [{ kind: "add", text: { en: "Managed: haiku", bn: "ম্যানেজড: haiku" } }, { kind: "change", text: { en: "Winner: managed", bn: "বিজয়ী: ম্যানেজড" } }],
    },
    {
      title: { en: "Lists merge", bn: "লিস্ট মার্জ হয়" },
      body: {
        en: "A list key such as permissions.allow does not compete. Claude Code combines the lists from the files. Example numbers: the rule counts are made up.",
        bn: "permissions.allow-এর মতো list key প্রতিযোগিতা করে না। Claude Code ফাইলগুলোর লিস্ট একসাথে করে। নমুনা সংখ্যা: রুলের সংখ্যা কল্পিত।",
      },
      changed: [{ kind: "add", text: { en: "allow rules from each level", bn: "প্রতিটা লেভেলের allow রুল" } }, { kind: "change", text: { en: "Lists add up: 5 rules", bn: "লিস্ট যোগ হয়: 5 রুল" } }],
    },
    {
      title: { en: "Env var beats files", bn: "env var জেতে ফাইলের উপর" },
      body: {
        en: "Environment variables are not a level in this stack. ANTHROPIC_MODEL in your shell applies over the model key from any settings file. Example numbers: the value opus is made up.",
        bn: "environment variable এই stack-এর কোনো লেভেল নয়। shell-এর ANTHROPIC_MODEL যেকোনো settings ফাইলের model key-এর উপরে প্রযোজ্য। নমুনা মান: opus কল্পিত।",
      },
      changed: [{ kind: "add", text: { en: "ANTHROPIC_MODEL in the shell", bn: "shell-এ ANTHROPIC_MODEL" } }, { kind: "change", text: { en: "Winner: the env var", bn: "বিজয়ী: env var" } }],
    },
  ],
  learn: [
    { text: { en: "The five levels, highest first", bn: "পাঁচটা লেভেল, উঁচু থেকে নিচু" }, step: 0 },
    { text: { en: "The highest level that sets a key wins", bn: "যে উঁচু লেভেল key set করে সে জেতে" }, step: 3 },
    { text: { en: "Managed settings cannot be overridden", bn: "managed settings বদলানো যায় না" }, step: 5 },
    { text: { en: "List keys merge instead of competing", bn: "list key প্রতিযোগিতা না করে মার্জ হয়" }, step: 6 },
    { text: { en: "An env var is not a level, and it wins", bn: "env var লেভেল নয়, তবু সে জেতে" }, step: 7 },
  ],
  recap: {
    en: "A single-value key such as model uses the highest level that sets it. List keys such as permissions.allow merge. An environment variable applies over the files. Most values here are examples.",
    bn: "model-এর মতো একক মানের key সবচেয়ে উঁচু লেভেল থেকে আসে। permissions.allow-এর মতো list key মার্জ হয়। environment variable ফাইলের উপরে প্রযোজ্য। এখানকার বেশিরভাগ মান নমুনা।",
  },
};

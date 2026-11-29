import type { VisualDef } from "./defs.ts";

/** The text of the "Which CLAUDE.md files load" visual. The file counts and the 240-line MEMORY.md are example numbers. */
export const DEF: VisualDef = {
  id: "configure-claude-md",
  title: { en: "Which CLAUDE.md files load", bn: "কোন CLAUDE.md ফাইল লোড হয়" },
  promise: {
    en: "Watch the files stack up from broad to specific, and see a subfolder file load only when Claude touches that folder.",
    bn: "ফাইলগুলো বড় সীমা থেকে নির্দিষ্ট সীমার ক্রমে জমা হতে দেখুন, আর দেখুন সাবফোল্ডারের ফাইল শুধু তখনই লোড হয় যখন Claude সেই ফোল্ডারে হাত দেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A fresh session", bn: "নতুন সেশন" },
      body: {
        en: "Each Claude Code session starts with a fresh context window. Nothing from earlier sessions is there. Four places can hold a CLAUDE.md file. The counts here are example numbers.",
        bn: "প্রতিটি Claude Code সেশন একটি নতুন কনটেক্সট উইন্ডো দিয়ে শুরু হয়। আগের সেশনের কিছুই নেই। চারটি জায়গায় CLAUDE.md ফাইল থাকতে পারে। এখানকার সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Empty context window", bn: "খালি কনটেক্সট উইন্ডো" } }],
    },
    {
      title: { en: "Broad files first", bn: "আগে বড় সীমার ফাইল" },
      body: {
        en: "Claude Code loads from the broadest scope to the most specific. The managed policy file loads first, then your user file in ~/.claude.",
        bn: "Claude Code সবচেয়ে বড় সীমা থেকে সবচেয়ে নির্দিষ্ট সীমার ক্রমে লোড করে। আগে managed policy ফাইল, তারপর ~/.claude-এর ইউজার ফাইল।",
      },
      changed: [{ kind: "add", text: { en: "Managed, then user", bn: "managed, তারপর ইউজার" } }, { kind: "change", text: { en: "2 files in context", bn: "কনটেক্সটে 2 ফাইল" } }],
    },
    {
      title: { en: "Project, then local", bn: "প্রজেক্ট, তারপর লোকাল" },
      body: {
        en: "Next the project CLAUDE.md loads, then CLAUDE.local.md. In one directory, CLAUDE.local.md comes after CLAUDE.md.",
        bn: "এরপর প্রজেক্টের CLAUDE.md লোড হয়, তারপর CLAUDE.local.md। একই ডিরেক্টরিতে CLAUDE.local.md আসে CLAUDE.md-এর পরে।",
      },
      changed: [{ kind: "add", text: { en: "Project, then local", bn: "প্রজেক্ট, তারপর লোকাল" } }, { kind: "change", text: { en: "4 files in context", bn: "কনটেক্সটে 4 ফাইল" } }],
    },
    {
      title: { en: "All files add up", bn: "সব ফাইল জোড়া লাগে" },
      body: {
        en: "Claude Code joins all the files it finds. One file does not override another. The order only decides which text comes later in the context.",
        bn: "Claude Code যত ফাইল পায় সব জোড়া লাগায়। একটি ফাইল আরেকটিকে override করে না। ক্রম শুধু ঠিক করে কোন লেখা কনটেক্সটে পরে আসবে।",
      },
      changed: [{ kind: "change", text: { en: "Joined, none overridden", bn: "জোড়া লাগানো, বাতিল নয়" } }],
    },
    {
      title: { en: "Subfolder stays dormant", bn: "সাবফোল্ডার ঘুমিয়ে থাকে" },
      body: {
        en: "tests/e2e/CLAUDE.md sits below the working directory. It does not load at launch, so a backend-only task does not pay for it.",
        bn: "tests/e2e/CLAUDE.md কাজের ডিরেক্টরির নিচে। এটি শুরুতে লোড হয় না, তাই শুধু ব্যাকএন্ডের কাজে এর খরচ লাগে না।",
      },
      changed: [{ kind: "add", text: { en: "tests/e2e file: not loaded", bn: "tests/e2e ফাইল: লোড হয়নি" } }],
    },
    {
      title: { en: "Touch an e2e file", bn: "e2e ফাইলে হাত দিন" },
      body: {
        en: "Claude reads, writes, or edits a file in tests/e2e/. Now that folder's CLAUDE.md loads. Use the switch to compare with no edit in that folder.",
        bn: "Claude tests/e2e/-এর কোনো ফাইল পড়ে, লেখে বা এডিট করে। এবার সেই ফোল্ডারের CLAUDE.md লোড হয়। সুইচ দিয়ে ওই ফোল্ডারে এডিট না করার সঙ্গে তুলনা করুন।",
      },
      changed: [{ kind: "change", text: { en: "tests/e2e file loads on touch", bn: "ছুঁলে tests/e2e ফাইল লোড" } }, { kind: "change", text: { en: "5 files with the switch on", bn: "সুইচ চালু হলে 5 ফাইল" } }],
    },
    {
      title: { en: "Memory loads too", bn: "মেমরিও লোড হয়" },
      body: {
        en: "Auto memory loads the first 200 lines or the first 25KB of MEMORY.md, whichever comes first. The example file has 240 lines (example number), so 200 load.",
        bn: "অটো মেমরি MEMORY.md-এর প্রথম 200 লাইন বা প্রথম 25KB লোড করে, যেটি আগে আসে। উদাহরণ ফাইলে 240 লাইন (উদাহরণ সংখ্যা), তাই 200 লোড হয়।",
      },
      changed: [{ kind: "add", text: { en: "MEMORY.md: first 200 lines", bn: "MEMORY.md: প্রথম 200 লাইন" } }],
    },
    {
      title: { en: "A request, not a block", bn: "অনুরোধ, বাধা নয়" },
      body: {
        en: "Claude treats CLAUDE.md as context, not as enforced configuration. A rule that lives only here is a request. To block an action, use a PreToolUse hook.",
        bn: "Claude CLAUDE.md-কে কনটেক্সট হিসেবে দেখে, বাধ্যতামূলক কনফিগারেশন হিসেবে নয়। শুধু এখানে থাকা নিয়ম একটি অনুরোধ। কোনো কাজ আটকাতে PreToolUse hook ব্যবহার করুন।",
      },
      changed: [{ kind: "add", text: { en: "Enforced by CLAUDE.md: 0", bn: "CLAUDE.md দিয়ে বাধ্য: 0" } }],
    },
  ],
  learn: [
    { text: { en: "Files load from broad to specific", bn: "ফাইল বড় সীমা থেকে নির্দিষ্টের ক্রমে লোড হয়" }, step: 2 },
    { text: { en: "Files add up; none overrides", bn: "ফাইল জোড়া লাগে, কোনোটি override করে না" }, step: 3 },
    { text: { en: "A subfolder file loads only on touch", bn: "সাবফোল্ডারের ফাইল শুধু ছুঁলে লোড হয়" }, step: 5 },
    { text: { en: "MEMORY.md loads up to 200 lines", bn: "MEMORY.md সর্বোচ্চ 200 লাইন লোড হয়" }, step: 6 },
    { text: { en: "CLAUDE.md asks; a hook enforces", bn: "CLAUDE.md অনুরোধ করে, hook বাধ্য করে" }, step: 7 },
  ],
  recap: {
    en: "Four layers load at launch, from managed to local, and add up. A subfolder CLAUDE.md loads only when Claude touches that folder. A rule only in CLAUDE.md is a request. File counts are examples.",
    bn: "চারটি স্তর শুরুতে managed থেকে local ক্রমে লোড হয় আর জোড়া লাগে। সাবফোল্ডারের CLAUDE.md লোড হয় শুধু Claude সেই ফোল্ডারে হাত দিলে। শুধু CLAUDE.md-এ থাকা নিয়ম একটি অনুরোধ। ফাইলের সংখ্যা উদাহরণ।",
  },
};

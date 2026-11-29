import type { VisualDef } from "./defs.ts";

/** The text of the vibe coding loop visual. The one bug is an example number, not from the page. */
export const DEF: VisualDef = {
  id: "vibe-coding-loop",
  title: { en: "The vibe coding loop", bn: "Vibe coding লুপ" },
  promise: {
    en: "Run describe, build, try and fix. Then give the agent a test command and see who catches the bug.",
    bn: "বর্ণনা, বানানো, চালানো আর ঠিক করার লুপ চালান। তারপর এজেন্টকে একটা টেস্ট কমান্ড দিন আর দেখুন বাগ কে ধরে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Describe the tool", bn: "টুলটা বর্ণনা করুন" },
      body: {
        en: "You describe the result you want in plain words, for example a page that exports test results. You lead the loop. The agent writes the code.",
        bn: "আপনি সহজ ভাষায় ফলাফল বর্ণনা করেন, যেমন টেস্টের ফলাফল export করার একটা পেজ। লুপে নেতৃত্ব আপনার। কোড লেখে এজেন্ট।",
      },
      changed: [{ kind: "add", text: { en: "You describe the tool", bn: "আপনি টুলটা বর্ণনা করেন" } }],
    },
    {
      title: { en: "The agent builds", bn: "এজেন্ট বানায়" },
      body: {
        en: "The agent writes the code and runs it. Tools such as Replit Agent, Cursor and Claude Code save checkpoints while they work, so you can go back.",
        bn: "এজেন্ট কোড লেখে আর চালায়। Replit Agent, Cursor, Claude Code-এর মতো টুল কাজের সময় checkpoint রাখে, তাই আপনি ফিরে যেতে পারেন।",
      },
      changed: [{ kind: "add", text: { en: "Checkpoint saved", bn: "checkpoint রাখা হলো" } }],
    },
    {
      title: { en: "Check or no check", bn: "চেক আছে বা নেই" },
      body: {
        en: "An agent stops when the work looks done. With a test command it runs the check and sees the failure. Example numbers: one bug, an empty export file. Use the switch.",
        bn: "কাজ শেষ মনে হলেই এজেন্ট থামে। টেস্ট কমান্ড থাকলে সে চেক চালিয়ে ব্যর্থতা দেখে। নমুনা সংখ্যা: একটা বাগ, খালি export ফাইল। সুইচ দিয়ে দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Test command: runs or not", bn: "টেস্ট কমান্ড: চলে বা চলে না" } },
        { kind: "change", text: { en: "With check: bug caught", bn: "চেক থাকলে: বাগ ধরা পড়ে" } },
      ],
    },
    {
      title: { en: "Preview appears", bn: "প্রিভিউ আসে" },
      body: {
        en: "The preview appears. With the check, the bug is already fixed. With no check, the preview looks fine and the empty file hides inside it.",
        bn: "প্রিভিউ আসে। চেক থাকলে বাগ আগেই ঠিক হয়ে গেছে। চেক না থাকলে প্রিভিউ ঠিক দেখায়, আর খালি ফাইলটা ভেতরে লুকিয়ে থাকে।",
      },
      changed: [
        { kind: "add", text: { en: "Preview of the tool", bn: "টুলের প্রিভিউ" } },
        { kind: "change", text: { en: "Round 1 done", bn: "রাউন্ড 1 শেষ" } },
      ],
    },
    {
      title: { en: "You try the flow", bn: "আপনি flow চালান" },
      body: {
        en: "Do not only read what the agent says it changed. Try the flow. With no check, you become the test suite and you find the bug yourself.",
        bn: "এজেন্ট কী বদলেছে বলে শুধু তা পড়বেন না, flow-টা চালিয়ে দেখুন। চেক না থাকলে আপনিই test suite হয়ে যান আর বাগটা নিজে খুঁজে পান।",
      },
      changed: [{ kind: "change", text: { en: "Without check: you find the bug", bn: "চেক ছাড়া: আপনি বাগ পান" } }],
    },
    {
      title: { en: "Describe the fix", bn: "ঠিক করার বর্ণনা" },
      body: {
        en: "With no check, you report the bug and a second round starts. With the check there is nothing to report, so one round was enough.",
        bn: "চেক না থাকলে আপনি বাগ জানান আর দ্বিতীয় রাউন্ড শুরু হয়। চেক থাকলে জানানোর কিছু নেই, তাই এক রাউন্ডই যথেষ্ট ছিল।",
      },
      changed: [{ kind: "change", text: { en: "Check saves a round", bn: "চেক একটা রাউন্ড বাঁচায়" } }],
    },
    {
      title: { en: "Commit a working step", bn: "কাজ-করা ধাপ commit" },
      body: {
        en: "Commit after each working step, so the whole team sees a history. Checkpoints are separate from Git, and they undo file changes only, not a database or an API.",
        bn: "প্রতিটা কাজ-করা ধাপের পর commit করুন, যাতে পুরো দল ইতিহাস দেখে। Checkpoint Git থেকে আলাদা, আর সেটা শুধু ফাইল ফেরায়, ডেটাবেস বা API নয়।",
      },
      changed: [
        { kind: "add", text: { en: "Commit in Git", bn: "Git-এ commit" } },
        { kind: "change", text: { en: "Checkpoint: files only", bn: "checkpoint: শুধু ফাইল" } },
      ],
    },
  ],
  learn: [
    { text: { en: "The loop: describe, build, try", bn: "লুপ: বর্ণনা, বানানো, চালানো" }, step: 0 },
    { text: { en: "Why the agent needs a check", bn: "এজেন্টের কেন একটা চেক লাগে" }, step: 2 },
    { text: { en: "Who catches the bug", bn: "বাগ কে ধরে" }, step: 4 },
    { text: { en: "Checkpoints are not Git", bn: "checkpoint মানে Git নয়" }, step: 6 },
  ],
  recap: {
    en: "With a test command the bug is caught before the preview and one round is enough. With none, you become the test suite. Commit working steps. The bug and round counts are example numbers.",
    bn: "টেস্ট কমান্ড থাকলে প্রিভিউয়ের আগেই বাগ ধরা পড়ে আর এক রাউন্ডই যথেষ্ট। না থাকলে আপনিই test suite। কাজ-করা ধাপ commit করুন। বাগ ও রাউন্ডের সংখ্যা নমুনা।",
  },
};

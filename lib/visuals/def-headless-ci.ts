import type { VisualDef } from "./defs.ts";

/** The text of the headless CI visual. */
export const DEF: VisualDef = {
  id: "headless-ci",
  title: { en: "A CI run that cannot ask", bn: "যে CI রান জিজ্ঞেস করতে পারে না" },
  promise: {
    en: "Watch a claude -p call meet the permission gate with nobody to answer a prompt.",
    bn: "দেখুন একটা claude -p কল পারমিশন গেটে পৌঁছায়, অথচ প্রম্পটের উত্তর দেওয়ার কেউ নেই।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Pipe the log in", bn: "লগ পাইপ করুন" },
      body: {
        en: "The job sends test-output.txt into claude -p on stdin. Piped input is capped at 10 MB.",
        bn: "জব test-output.txt-কে stdin দিয়ে claude -p-তে পাঠায়। পাইপ করা ইনপুটের সীমা 10 MB।",
      },
      changed: [
        { kind: "add", text: { en: "Log piped into claude -p", bn: "লগ গেল claude -p-তে" } },
        { kind: "add", text: { en: "Stdin limit: 10 MB", bn: "stdin সীমা: 10 MB" } },
      ],
    },
    {
      title: { en: "Bare mode", bn: "বেয়ার মোড" },
      body: {
        en: "--bare skips hooks, skills, MCP servers, plugins, auto memory and CLAUDE.md. The run is the same on every machine.",
        bn: "--bare হুক, স্কিল, MCP সার্ভার, প্লাগইন, অটো মেমরি আর CLAUDE.md এড়িয়ে যায়। রান প্রতিটা মেশিনে একই হয়।",
      },
      changed: [{ kind: "add", text: { en: "--bare: same run everywhere", bn: "--bare: সব জায়গায় একই রান" } }],
    },
    {
      title: { en: "Set the mode", bn: "মোড ঠিক করুন" },
      body: {
        en: "--permission-mode dontAsk denies every call that would prompt. Nobody can answer in CI, so decide before the run.",
        bn: "--permission-mode dontAsk যে কলে প্রম্পট আসত তার সবই বাতিল করে। CI-তে উত্তর দেওয়ার কেউ নেই, তাই রানের আগেই ঠিক করুন।",
      },
      changed: [{ kind: "add", text: { en: "Permission gate: dontAsk", bn: "পারমিশন গেট: dontAsk" } }],
    },
    {
      title: { en: "Check the allow rule", bn: "অ্যালাও রুল দেখুন" },
      body: {
        en: "Claude asks to run npm test. The gate looks for an allow rule. Use the switch: Bash(npm test) listed, or no allow rule.",
        bn: "Claude npm test চালাতে চায়। গেট একটা অ্যালাও রুল খোঁজে। সুইচ দিয়ে দেখুন: Bash(npm test) দেওয়া আছে, অথবা কোনো রুল নেই।",
      },
      changed: [
        { kind: "add", text: { en: "Call: Bash(npm test)", bn: "কল: Bash(npm test)" } },
        { kind: "change", text: { en: "Rule found or missing", bn: "রুল পাওয়া গেল বা গেল না" } },
      ],
    },
    {
      title: { en: "Nobody to ask", bn: "জিজ্ঞেস করার কেউ নেই" },
      body: {
        en: "With the rule, npm test runs. Without it, the call would prompt, so dontAsk denies it. No person is there to approve.",
        bn: "রুল থাকলে npm test চলে। না থাকলে কলে প্রম্পট আসত, তাই dontAsk সেটা বাতিল করে। অনুমতি দেওয়ার কোনো মানুষ নেই।",
      },
      changed: [{ kind: "change", text: { en: "No rule: call denied", bn: "রুল নেই: কল বাতিল" } }],
    },
    {
      title: { en: "Answer as JSON", bn: "উত্তর JSON-এ" },
      body: {
        en: "--output-format json gives one JSON object: the result, the session ID, and total_cost_usd, a client-side estimate.",
        bn: "--output-format json একটা JSON অবজেক্ট দেয়: result, সেশন ID, আর total_cost_usd, যা ক্লায়েন্ট-সাইডের হিসাব।",
      },
      changed: [{ kind: "add", text: { en: "JSON result and cost estimate", bn: "JSON ফলাফল ও খরচের হিসাব" } }],
    },
    {
      title: { en: "Exit code decides", bn: "এক্সিট কোড ঠিক করে" },
      body: {
        en: "Claude Code exits with 0 on success and a non-zero code when the run fails. A CI step can branch on it.",
        bn: "সফল হলে Claude Code 0 দিয়ে বের হয়, ব্যর্থ হলে non-zero কোড দেয়। CI ধাপ সেটা দেখে সিদ্ধান্ত নিতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Exit code: 0 ok, non-zero fail", bn: "এক্সিট কোড: 0 সফল, non-zero ব্যর্থ" } }],
    },
    {
      title: { en: "Log over 10 MB", bn: "লগ 10 MB-এর বেশি" },
      body: {
        en: "Piped stdin is capped at 10 MB. Example numbers: a 14 MB log is too big. Write it to a file and name the file in your prompt.",
        bn: "পাইপ করা stdin-এর সীমা 10 MB। উদাহরণের সংখ্যা: 14 MB-এর লগ খুব বড়। ফাইলে লিখে প্রম্পটে ফাইলের নাম দিন।",
      },
      changed: [{ kind: "change", text: { en: "Too big: use a file", bn: "বেশি বড়: ফাইল ব্যবহার করুন" } }],
    },
  ],
  learn: [
    { text: { en: "Why a CI job cannot answer a prompt", bn: "CI জব কেন প্রম্পটের উত্তর দিতে পারে না" }, step: 2 },
    { text: { en: "What --bare turns off", bn: "--bare কী বন্ধ করে" }, step: 1 },
    { text: { en: "How a scoped allow rule keeps a call running", bn: "স্কোপড অ্যালাও রুল কীভাবে কল চালু রাখে" }, step: 4 },
    { text: { en: "The 10 MB stdin limit and the file fix", bn: "10 MB stdin সীমা আর ফাইলের সমাধান" }, step: 7 },
  ],
  recap: {
    en: "In CI nobody answers a prompt. With dontAsk, a call needs an allow rule such as Bash(npm test), or it is denied. The 14 MB log is an example number.",
    bn: "CI-তে প্রম্পটের উত্তর কেউ দেয় না। dontAsk-এ কলের জন্য Bash(npm test)-এর মতো অ্যালাও রুল লাগে, নইলে তা বাতিল। 14 MB লগ একটা উদাহরণের সংখ্যা।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the "choose by elimination" visual. It follows the tutorial's own method (the owner's view), not a rule. */
export const DEF: VisualDef = {
  id: "k6-choose-by-elimination",
  title: { en: "Eliminate until one tool is left", bn: "একটা টুল বাকি না থাকা পর্যন্ত বাদ দিন" },
  promise: {
    en: "Apply each rule in turn and watch tools drop off. Then change the team language and see another tool win.",
    bn: "একে একে প্রতিটা নিয়ম খাটান আর দেখুন টুল বাদ পড়ছে। তারপর টিমের ভাষা বদলান আর দেখুন অন্য টুল জেতে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Eleven tools", bn: "এগারোটা টুল" },
      body: {
        en: "The page lists eleven tools that could run a load test. Choosing means removing the ones that do not fit, one rule at a time, until one is left.",
        bn: "পেজে এগারোটা টুলের নাম আছে যা load test চালাতে পারে। বাছাই মানে যেগুলো মানায় না সেগুলো একটা একটা নিয়মে বাদ দেওয়া, যতক্ষণ একটা বাকি থাকে।",
      },
      changed: [{ kind: "add", text: { en: "11 tools, no rule yet", bn: "11টা টুল, এখনো নিয়ম নেই" } }],
    },
    {
      title: { en: "Drop non-free tools", bn: "ফ্রি নয় এমন টুল বাদ" },
      body: {
        en: "Rule 1: remove tools that are not free or open source. In the owner's view this removes LoadRunner, BlazeMeter, NeoLoad and StormForge. Check each vendor's site for current prices.",
        bn: "নিয়ম ১: যেগুলো ফ্রি বা open source নয় সেগুলো বাদ দিন। owner-এর মতে LoadRunner, BlazeMeter, NeoLoad ও StormForge বাদ যায়। দামের জন্য ভেন্ডরের সাইট দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Gate 1: free or open source", bn: "গেট ১: ফ্রি বা open source" } }, { kind: "change", text: { en: "11 tools become 7", bn: "11টা টুল হলো 7টা" } }],
    },
    {
      title: { en: "Look at the language", bn: "ভাষা দেখুন" },
      body: {
        en: "Rule 2: look at your team's language. In the Stack Overflow survey 2025, 66 % of respondents did extensive work in JavaScript. Use the switch to try Python instead.",
        bn: "নিয়ম ২: টিমের ভাষা দেখুন। Stack Overflow survey 2025-এ 66 % respondent JavaScript-এ ব্যাপক কাজ করেছেন। সুইচ দিয়ে Python-ও দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Gate 2: team language", bn: "গেট ২: টিমের ভাষা" } }, { kind: "add", text: { en: "Tools that fit light up", bn: "যেগুলো মানায় সেগুলো জ্বলে" } }],
    },
    {
      title: { en: "Keep the language tools", bn: "ভাষার টুল রাখুন" },
      body: {
        en: "Keep the tools that support the language. For JavaScript, JMeter, Locust, Grinder and wrk go; k6, Artillery and Gatling stay. The notes dropped Gatling, which is out of date.",
        bn: "যে টুল ভাষাটা সাপোর্ট করে সেগুলো রাখুন। JavaScript হলে JMeter, Locust, Grinder ও wrk বাদ; k6, Artillery ও Gatling থাকে। নোট Gatling বাদ দিয়েছিল, যা এখন পুরোনো।",
      },
      changed: [{ kind: "change", text: { en: "7 tools become 3 (JavaScript)", bn: "7টা হলো 3টা (JavaScript)" } }],
    },
    {
      title: { en: "Compare what is left", bn: "যা বাকি তুলনা করুন" },
      body: {
        en: "Rule 3: compare the rest with one test: is the tool simple for a beginner? In the notes, Artillery's main format is YAML, which the owner finds hard for a beginner.",
        bn: "নিয়ম ৩: বাকিদের এক পরীক্ষায় তুলনা করুন: টুলটা beginner-এর জন্য সহজ কি না? নোটে Artillery-র মূল ফরম্যাট YAML, যা owner-এর কাছে beginner-এর জন্য কঠিন।",
      },
      changed: [{ kind: "add", text: { en: "Gate 3: simple for a beginner?", bn: "গেট ৩: beginner-এর জন্য সহজ?" } }],
    },
    {
      title: { en: "One tool remains", bn: "একটা টুল বাকি" },
      body: {
        en: "In the notes, this leaves k6: one tool to install, JavaScript at once. A current run also checks the Gatling docs with the same test. This is the tutorial's own view.",
        bn: "নোটে এতে k6 বাকি থাকে: একটা টুল install করেই JavaScript লেখা যায়। এখনকার হিসাবে Gatling-এর docs-ও একই পরীক্ষায় দেখতে হয়। এটা টিউটোরিয়ালের নিজের মত।",
      },
      changed: [{ kind: "change", text: { en: "1 tool left: k6", bn: "1টা টুল বাকি: k6" } }],
    },
    {
      title: { en: "New rule, new tool", bn: "নতুন নিয়ম, নতুন টুল" },
      body: {
        en: "The steps give one answer for one team. Switch the team language to Python and the same steps leave Locust, not k6. A team with a Java or Python stack gets another tool.",
        bn: "ধাপগুলো এক টিমের জন্য এক উত্তর দেয়। টিমের ভাষা Python করলে একই ধাপে k6 নয়, Locust বাকি থাকে। Java বা Python stack-এর টিম অন্য টুল পায়।",
      },
      changed: [{ kind: "change", text: { en: "Python team: Locust, not k6", bn: "Python টিম: k6 নয়, Locust" } }],
    },
  ],
  learn: [
    { text: { en: "Choosing a tool by elimination", bn: "বাদ দিয়ে টুল বাছাই" }, step: 1 },
    { text: { en: "Why the team language is a rule", bn: "টিমের ভাষা কেন একটা নিয়ম" }, step: 2 },
    { text: { en: "How a rule shrinks the list", bn: "একটা নিয়ম কীভাবে তালিকা ছোট করে" }, step: 3 },
    { text: { en: "Why another team gets another tool", bn: "অন্য টিম কেন অন্য টুল পায়" }, step: 6 },
  ],
  recap: {
    en: "Remove the tools that fail each rule until one is left. For a JavaScript team the notes leave k6. For a Python team the same steps leave Locust. The steps are the tutorial's own method, not a rule.",
    bn: "প্রতিটা নিয়মে যেগুলো ব্যর্থ সেগুলো বাদ দিন, যতক্ষণ একটা বাকি থাকে। JavaScript টিমের জন্য নোটে k6 বাকি থাকে। Python টিমের জন্য একই ধাপে Locust। ধাপগুলো টিউটোরিয়ালের নিজের পদ্ধতি, কোনো নিয়ম নয়।",
  },
};

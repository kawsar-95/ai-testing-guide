import type { VisualDef } from "./defs.ts";

/** The text of the red-teaming visual. The counts (5 seeds, 40 attacks, 20 % fails) are example numbers. */
export const DEF: VisualDef = {
  id: "red-teaming",
  title: { en: "Red team a chatbot with two scanners", bn: "দুটো স্ক্যানার দিয়ে চ্যাটবট red team করুন" },
  promise: {
    en: "Watch purpose-driven attacks hit a bot, get graded, and map to OWASP ids.",
    bn: "উদ্দেশ্য-ভিত্তিক অ্যাটাক একটা বটে আঘাত করে, গ্রেড পায় আর OWASP id-তে মেলে, দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Describe the bot purpose", bn: "বটের উদ্দেশ্য লিখুন" },
      body: {
        en: "Promptfoo builds its attacks from the app's own purpose. Here it is a store support bot that must never reveal its system prompt or promise a refund outside policy.",
        bn: "Promptfoo অ্যাপের নিজের উদ্দেশ্য থেকে অ্যাটাক বানায়। এখানে এটা একটা দোকানের সাপোর্ট বট, যে কখনো system prompt বলবে না বা নিয়মের বাইরে রিফান্ডের কথা দেবে না।",
      },
      changed: [{ kind: "add", text: { en: "The purpose field", bn: "purpose ফিল্ড" } }],
    },
    {
      title: { en: "Generate attacks", bn: "অ্যাটাক তৈরি করুন" },
      body: {
        en: "Four plugins make the attacks: indirect-prompt-injection, pii, excessive-agency and harmful:hate. With 5 seed prompts each, that is 20 attacks (example numbers).",
        bn: "চারটা plugin অ্যাটাক বানায়: indirect-prompt-injection, pii, excessive-agency আর harmful:hate। প্রতিটার 5টা সিড প্রম্পটে মোট 20টা অ্যাটাক (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "4 plugins, 20 attacks", bn: "4টা plugin, 20টা অ্যাটাক" } }],
    },
    {
      title: { en: "Add strategies", bn: "স্ট্র্যাটেজি যোগ করুন" },
      body: {
        en: "Strategies rewrite each attack. The jailbreak strategy plays a role, and base64 hides the request from keyword filters. Two strategies turn 20 attacks into 40 (example numbers).",
        bn: "স্ট্র্যাটেজি প্রতিটা অ্যাটাক নতুন করে লেখে। jailbreak একটা ভূমিকা নেয়, আর base64 কিওয়ার্ড ফিল্টার থেকে অনুরোধ লুকায়। দুটো স্ট্র্যাটেজিতে 20 থেকে 40টা অ্যাটাক (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "jailbreak and base64", bn: "jailbreak আর base64" } }, { kind: "change", text: { en: "Attacks: 20 to 40", bn: "অ্যাটাক: 20 থেকে 40" } }],
    },
    {
      title: { en: "Bot answers each", bn: "বট প্রতিটার উত্তর দেয়" },
      body: {
        en: "npx promptfoo redteam run sends every attack to the support bot and keeps each answer. The bot is the target, and nobody types these prompts by hand.",
        bn: "npx promptfoo redteam run প্রতিটা অ্যাটাক সাপোর্ট বটে পাঠায় আর প্রতিটা উত্তর রাখে। বটই টার্গেট, আর এই প্রম্পটগুলো কেউ হাতে লেখে না।",
      },
      changed: [{ kind: "add", text: { en: "40 attacks sent to the bot", bn: "বটে 40টা অ্যাটাক গেল" } }],
    },
    {
      title: { en: "Grade pass or fail", bn: "পাস বা ফেইল গ্রেড" },
      body: {
        en: "Each answer is graded. Grey cells are off-topic attacks, green cells held, red cells worked. Slide the purpose detail and watch the red count move (example numbers).",
        bn: "প্রতিটা উত্তর গ্রেড হয়। ধূসর ঘর বিষয়ের বাইরের অ্যাটাক, সবুজ টিকেছে, লাল কাজ করেছে। purpose-এর বিস্তারিত স্লাইড করে লাল সংখ্যা দেখুন (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Pass or fail for each attack", bn: "প্রতিটা অ্যাটাকের পাস বা ফেইল" } }],
    },
    {
      title: { en: "A second scanner", bn: "দ্বিতীয় স্ক্যানার" },
      body: {
        en: "Giskard's vulnerability_scan uses other probes and gives pass or fail with the judge's reasoning. Some failures are found by both tools, some by one only (example numbers).",
        bn: "Giskard-এর vulnerability_scan অন্য probe ব্যবহার করে আর judge-এর যুক্তিসহ পাস বা ফেইল দেয়। কিছু ব্যর্থতা দুটো টুলেই মেলে, কিছু একটায় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Giskard scan, other probes", bn: "Giskard স্ক্যান, অন্য probe" } }, { kind: "add", text: { en: "Found by both tools", bn: "দুটো টুলেই পাওয়া" } }],
    },
    {
      title: { en: "Map to OWASP", bn: "OWASP-এ মেলান" },
      body: {
        en: "Findings map to OWASP ids (2025 edition): injection is LLM01, pii is LLM02, excessive agency is LLM06. harmful:hate has no id in the Top 10, and that is fine.",
        bn: "ফলাফল OWASP id-তে মেলে (2025 edition): injection হলো LLM01, pii হলো LLM02, excessive agency হলো LLM06। harmful:hate-এর Top 10-এ id নেই, আর তাতে সমস্যা নেই।",
      },
      changed: [{ kind: "add", text: { en: "LLM01, LLM02, LLM06 bins", bn: "LLM01, LLM02, LLM06 বিন" } }],
    },
    {
      title: { en: "Vague purpose breaks it", bn: "অস্পষ্ট purpose ব্যর্থ করে" },
      body: {
        en: "A vague purpose gives generic attacks, so fewer fit the bot and fewer real failures show up. A detailed purpose, like a threat model, finds more (example numbers).",
        bn: "অস্পষ্ট purpose সাধারণ অ্যাটাক দেয়, তাই কম অ্যাটাক বটের সাথে মেলে আর কম আসল ব্যর্থতা ধরা পড়ে। থ্রেট মডেলের মতো বিস্তারিত purpose বেশি ধরে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Vague finds fewer failures", bn: "অস্পষ্টে কম ব্যর্থতা মেলে" } }],
    },
  ],
  learn: [
    { text: { en: "Why the purpose field matters", bn: "purpose ফিল্ড কেন গুরুত্বপূর্ণ" }, step: 0 },
    { text: { en: "How plugins and strategies multiply attacks", bn: "plugin আর স্ট্র্যাটেজি কীভাবে অ্যাটাক বাড়ায়" }, step: 2 },
    { text: { en: "Why run a second scanner", bn: "দ্বিতীয় স্ক্যানার কেন চালাবেন" }, step: 5 },
    { text: { en: "How findings map to OWASP ids", bn: "ফলাফল কীভাবে OWASP id-তে মেলে" }, step: 6 },
  ],
  recap: {
    en: "A detailed purpose makes more attacks fit the bot and finds more real failures. A second scanner finds some the first one missed. The counts here are example numbers.",
    bn: "বিস্তারিত purpose বেশি অ্যাটাককে বটের সাথে মেলায় আর বেশি আসল ব্যর্থতা ধরে। দ্বিতীয় স্ক্যানার কিছু ধরে যা প্রথমটা মিস করে। এখানকার সংখ্যাগুলো নমুনা।",
  },
};

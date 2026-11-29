import type { VisualDef } from "./defs.ts";

/** The text of the fine-tuning visual. The 90% and 99% scores are example numbers. */
export const DEF: VisualDef = {
  id: "ai-fine-tuning",
  title: { en: "Prompt first, then tune, then test", bn: "আগে প্রম্পট, তারপর টিউন, তারপর টেস্ট" },
  promise: {
    en: "Follow a bug-triage classifier from a prompt baseline to a fine-tuned model, and see why the holdout must stay apart.",
    bn: "একটা বাগ-ট্রিয়াজ ক্লাসিফায়ারকে প্রম্পট বেসলাইন থেকে fine-tuned মডেল পর্যন্ত অনুসরণ করুন, আর দেখুন holdout কেন আলাদা থাকতে হবে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Prompt baseline", bn: "প্রম্পট বেসলাইন" },
      body: {
        en: "The team writes a prompt with clear rules and runs it on 100 old reports with known classes. The prompt gets 81% right. This is the eval and the baseline.",
        bn: "টিম পরিষ্কার নিয়মসহ একটা প্রম্পট লেখে আর জানা শ্রেণিসহ 100টা পুরোনো রিপোর্টে চালায়। প্রম্পট 81% ঠিক পায়। এটাই eval আর baseline।",
      },
      changed: [{ kind: "add", text: { en: "Baseline: 81 of 100 right", bn: "baseline: 100-এর মধ্যে 81 ঠিক" } }],
    },
    {
      title: { en: "Read the errors", bn: "ভুলগুলো পড়ুন" },
      body: {
        en: "Most errors mix up API and Data. This tells the team what the new examples must teach. A classification task like this is a good fit for SFT.",
        bn: "বেশিরভাগ ভুলে API আর Data গুলিয়ে যায়। এতে টিম বোঝে নতুন উদাহরণ কী শেখাবে। এমন classification কাজ SFT-র জন্য ভালো মানানসই।",
      },
      changed: [{ kind: "add", text: { en: "Errors: API and Data mixed", bn: "ভুল: API আর Data গোলমাল" } }],
    },
    {
      title: { en: "Write 50 examples", bn: "50টা উদাহরণ লিখুন" },
      body: {
        en: "The team writes 50 more labeled examples, with many hard API and Data cases. Each is a prompt with its correct answer. OpenAI suggests a start with 50 good examples.",
        bn: "টিম আরও 50টা লেবেল দেওয়া উদাহরণ লেখে, অনেকগুলো কঠিন API আর Data কেস। প্রতিটা একটা প্রম্পট আর তার সঠিক উত্তর। OpenAI শুরুতে 50টা ভালো উদাহরণ নিতে বলে।",
      },
      changed: [{ kind: "add", text: { en: "Training set: 50 examples", bn: "ট্রেনিং সেট: 50টা উদাহরণ" } }],
    },
    {
      title: { en: "Set holdout apart", bn: "holdout আলাদা রাখুন" },
      body: {
        en: "The team keeps 20 old reports apart as a holdout set, before the job. Use the switch to see what happens if the holdout is not kept apart.",
        bn: "job-এর আগে টিম 20টা পুরোনো রিপোর্ট holdout সেট হিসেবে আলাদা রাখে। holdout আলাদা না রাখলে কী হয়, তা সুইচ দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Holdout: 20 reports", bn: "holdout: 20টা রিপোর্ট" } }, { kind: "change", text: { en: "Switch: apart or leaked", bn: "সুইচ: আলাদা বা লিক" } }],
    },
    {
      title: { en: "Train the job", bn: "job চালান" },
      body: {
        en: "The team creates a fine-tuning job on the base model with the 50 examples. When it ends, the job returns a model ID that starts with ft:.",
        bn: "টিম বেস মডেলে 50টা উদাহরণ দিয়ে একটা fine-tuning job তৈরি করে। শেষ হলে job একটা মডেল ID দেয়, যা ft: দিয়ে শুরু।",
      },
      changed: [{ kind: "add", text: { en: "Tuned model: ft: ID", bn: "টিউনড মডেল: ft: ID" } }],
    },
    {
      title: { en: "Compare on holdout", bn: "holdout-এ তুলনা" },
      body: {
        en: "The same eval runs on the holdout set. Example numbers: 90% when the holdout was kept apart, 99% when it leaked into training. The 99% is fake: the model saw the test.",
        bn: "holdout সেটে একই eval চলে। উদাহরণ সংখ্যা: holdout আলাদা থাকলে 90%, ট্রেনিংয়ে লিক হলে 99%। 99% ভুয়া: মডেল পরীক্ষাটা আগেই দেখেছে।",
      },
      changed: [{ kind: "add", text: { en: "Tuned score on holdout", bn: "holdout-এ টিউনড স্কোর" } }, { kind: "change", text: { en: "Leaked: score jumps to 99%", bn: "লিক হলে স্কোর 99%" } }],
    },
    {
      title: { en: "Ship only if it wins", bn: "জিতলেই চালু করুন" },
      body: {
        en: "Tutorial's own view: ship the tuned model only if it beats the prompt on the holdout set, and keep the eval for each new version. A leaked score proves nothing.",
        bn: "টিউটোরিয়ালের নিজের মত: টিউনড মডেল তখনই চালু করুন, যখন সেটা holdout সেটে প্রম্পটকে হারায়, আর প্রতিটা নতুন ভার্সনের জন্য eval রাখুন। লিক হওয়া স্কোর কিছুই প্রমাণ করে না।",
      },
      changed: [{ kind: "add", text: { en: "Ship rule: tuned beats prompt", bn: "নিয়ম: টিউনড প্রম্পটকে হারাবে" } }],
    },
  ],
  learn: [
    { text: { en: "Why a prompt baseline comes first", bn: "কেন আগে প্রম্পট বেসলাইন লাগে" }, step: 0 },
    { text: { en: "What the 50 examples are", bn: "50টা উদাহরণ কী" }, step: 2 },
    { text: { en: "Why the holdout stays apart", bn: "holdout কেন আলাদা থাকে" }, step: 5 },
    { text: { en: "When to ship the tuned model", bn: "কখন টিউনড মডেল চালু করবেন" }, step: 6 },
  ],
  recap: {
    en: "Prompt first for a baseline, then tune on your own examples, then test on a holdout that was never in training. Ship only if the tuned model beats the prompt. The 90% and 99% are example numbers.",
    bn: "আগে প্রম্পটে বেসলাইন, তারপর নিজের উদাহরণে টিউন, তারপর ট্রেনিংয়ে কখনো না থাকা holdout-এ টেস্ট। টিউনড মডেল প্রম্পটকে হারালেই চালু করুন। 90% আর 99% উদাহরণ সংখ্যা।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the fine-tune vs base visual. Case counts, prices and the cost rule are example numbers. */
export const DEF: VisualDef = {
  id: "finetune-vs-base",
  title: { en: "Gain on target, loss elsewhere", bn: "টার্গেটে লাভ, অন্য জায়গায় ক্ষতি" },
  promise: {
    en: "Compare the base and fine-tuned columns, then move the weight on general capability and see the verdict flip.",
    bn: "base ও fine-tuned কলাম তুলনা করুন, তারপর সাধারণ সক্ষমতার ওজন সরান আর দেখুন সিদ্ধান্ত উল্টে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Same datasets, both models", bn: "একই ডেটাসেট, দুই মডেল" },
      body: {
        en: "Run the same datasets against both models. Design the eval before you look at any score, and never test on the training data.",
        bn: "একই dataset দুটো মডেলের ওপর চালান। কোনো স্কোর দেখার আগে eval ডিজাইন করুন, আর training data-তে কখনো টেস্ট করবেন না।",
      },
      changed: [{ kind: "add", text: { en: "Base and fine-tuned model", bn: "base ও fine-tuned মডেল" } }, { kind: "add", text: { en: "Same datasets for both", bn: "দুটোর জন্য একই dataset" } }],
    },
    {
      title: { en: "Target task improves", bn: "টার্গেট টাস্ক ভালো হয়" },
      body: {
        en: "On the target task the fine-tune goes from 0.72 to 0.94, a delta of +0.22. This is why the fine-tune exists. Shown here as points out of 100.",
        bn: "target task-এ fine-tune 0.72 থেকে 0.94 হয়, ডেল্টা +0.22। এই কারণেই fine-tune করা। এখানে 100-এর মধ্যে পয়েন্টে দেখানো।",
      },
      changed: [{ kind: "add", text: { en: "Target 72 to 94: +22", bn: "টার্গেট 72 থেকে 94: +22" } }],
    },
    {
      title: { en: "General score dips", bn: "সাধারণ স্কোর কমে" },
      body: {
        en: "General reasoning drops from 0.81 to 0.74, seven points. That row decides whether the fine-tune is worth it. A team that reports only the target row says yes.",
        bn: "সাধারণ reasoning 0.81 থেকে 0.74-এ নামে, সাত পয়েন্ট। এই সারিই ঠিক করে fine-tune দাম উপযোগী কি না। যে দল শুধু target সারি দেখায়, তারা হ্যাঁ বলে।",
      },
      changed: [{ kind: "add", text: { en: "General 81 to 74: -7", bn: "সাধারণ 81 থেকে 74: -7" } }, { kind: "add", text: { en: "Weighted delta", bn: "ওজনসহ ডেল্টা" } }],
    },
    {
      title: { en: "List regressed cases", bn: "রিগ্রেস্ড কেসের তালিকা" },
      body: {
        en: "Compare case by case. The cases the base model passed and the tuned model fails are the forgetting. Failures that also hit the base are noise. Example counts, not from the page.",
        bn: "কেস ধরে ধরে তুলনা করুন। base যা পাস করেছিল কিন্তু tuned ফেইল করছে, সেগুলোই forgetting। base-এও যা ফেইল করে তা noise। উদাহরণ সংখ্যা, পেজের নয়।",
      },
      changed: [{ kind: "add", text: { en: "11 regressed, 4 gained (example)", bn: "11 regressed, 4 gained (উদাহরণ)" } }],
    },
    {
      title: { en: "Format check runs", bn: "ফরম্যাট যাচাই চলে" },
      body: {
        en: "A format regression test checks the tuned output still starts with <result> and ends with </result>. Serving changes can break it while the weights stay the same. Example: 20 cases.",
        bn: "format regression টেস্ট দেখে tuned আউটপুট এখনো <result> দিয়ে শুরু আর </result> দিয়ে শেষ হয় কি না। weight একই থাকলেও serving বদলে এটা ভাঙতে পারে। উদাহরণ: 20 কেস।",
      },
      changed: [{ kind: "add", text: { en: "Format check, 20 / 20 (example)", bn: "ফরম্যাট যাচাই, 20 / 20 (উদাহরণ)" } }],
    },
    {
      title: { en: "Add serving cost", bn: "serving খরচ যোগ করুন" },
      body: {
        en: "Cost is the third column: 1,100 tokens per query for base, 1,150 for tuned. The page leaves the price open, so the prices here are example numbers.",
        bn: "খরচ তৃতীয় কলাম: base-এ প্রতি query-তে 1,100 টোকেন, tuned-এ 1,150। পেজ দাম খোলা রেখেছে, তাই এখানের দাম উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Cost per 1k queries (example)", bn: "প্রতি 1k query খরচ (উদাহরণ)" } }],
    },
    {
      title: { en: "Verdict: worth it?", bn: "সিদ্ধান্ত: উপযোগী?" },
      body: {
        en: "Worth it when the gain pays for the lost general capability and the cost. Move the slider: the same two columns give a different verdict when general capability matters more.",
        bn: "লাভ যখন হারানো সাধারণ সক্ষমতা আর খরচ পুষিয়ে দেয়, তখনই উপযোগী। স্লাইডার সরান: সাধারণ সক্ষমতা বেশি গুরুত্বপূর্ণ হলে একই দুই কলামে ভিন্ন সিদ্ধান্ত আসে।",
      },
      changed: [{ kind: "add", text: { en: "Net verdict", bn: "নেট সিদ্ধান্ত" } }, { kind: "change", text: { en: "Flips as the weight moves", bn: "ওজন সরলে উল্টে যায়" } }],
    },
  ],
  learn: [
    { text: { en: "Why you run the same datasets on both models", bn: "কেন দুই মডেলে একই dataset চালাতে হয়" }, step: 0 },
    { text: { en: "Why the general row decides the verdict", bn: "কেন সাধারণ সারিই সিদ্ধান্ত ঠিক করে" }, step: 2 },
    { text: { en: "How regressions name catastrophic forgetting", bn: "regression কীভাবে catastrophic forgetting দেখায়" }, step: 3 },
    { text: { en: "Why cost belongs next to quality", bn: "কেন মানের পাশে খরচ থাকে" }, step: 5 },
    { text: { en: "How the verdict depends on what you value", bn: "আপনি কী মূল্য দেন তার ওপর সিদ্ধান্ত কীভাবে নির্ভর করে" }, step: 6 },
  ],
  recap: {
    en: "Report the delta on every dataset, not only the target. Whether a fine-tune is worth it is a number: gain, minus lost general capability, minus cost. Case counts and prices here are examples.",
    bn: "শুধু target নয়, প্রতিটা dataset-এর ডেল্টা রিপোর্ট করুন। fine-tune উপযোগী কি না একটা সংখ্যা: লাভ, বিয়োগ হারানো সাধারণ সক্ষমতা, বিয়োগ খরচ। কেস সংখ্যা আর দাম এখানে উদাহরণ।",
  },
};

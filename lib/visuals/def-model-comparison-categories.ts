import type { VisualDef } from "./defs.ts";

/** The text of the model-comparison visual. The re-run numbers in steps 6 and 7 are example numbers. */
export const DEF: VisualDef = {
  id: "model-comparison-categories",
  title: { en: "The average hides the failing category", bn: "গড় ব্যর্থ ধরনটাকে লুকিয়ে রাখে" },
  promise: {
    en: "Switch from one overall score to a per-category table and see where a cheap model breaks.",
    bn: "একটা সামগ্রিক স্কোর থেকে ধরন অনুযায়ী টেবিলে যান আর দেখুন সস্তা মডেল কোথায় ভাঙে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A golden dataset", bn: "একটা golden dataset" },
      body: {
        en: "A golden dataset is a fixed set of question-and-expected-fact pairs. Fifty pairs is a reasonable start. It must stay stable, so two runs weeks apart compare the same thing.",
        bn: "golden dataset হলো প্রশ্ন আর প্রত্যাশিত তথ্যের একটা নির্দিষ্ট তালিকা। পঞ্চাশটা জোড়া দিয়ে শুরু করা যুক্তিসঙ্গত। এটা স্থিতিশীল থাকতে হবে, যাতে কয়েক সপ্তাহ পরের দুটো রান একই জিনিস তুলনা করে।",
      },
      changed: [{ kind: "add", text: { en: "Golden dataset: 50 pairs", bn: "golden dataset: ৫০ জোড়া" } }],
    },
    {
      title: { en: "One config, three models", bn: "একটা config, তিনটা মডেল" },
      body: {
        en: "One config lists three providers: sonnet, haiku and luna. One command runs the same dataset through all of them. One run gives one row per case per provider.",
        bn: "একটা config-এ তিনটা provider আছে: sonnet, haiku আর luna। একটা কমান্ড একই dataset তিনটার মধ্যেই চালায়। এক রানে প্রতি কেস প্রতি provider-এর একটা সারি পাওয়া যায়।",
      },
      changed: [{ kind: "add", text: { en: "Three providers, one run", bn: "তিনটা provider, একটা রান" } }],
    },
    {
      title: { en: "Look at the averages", bn: "গড়গুলো দেখুন" },
      body: {
        en: "Overall is the case-weighted average of the category scores. Sonnet 0.95, haiku 0.88. The cheap model looks fine. The table totals 40 cases here (example size).",
        bn: "সামগ্রিক স্কোর হলো ধরনের স্কোরগুলোর কেস-ভিত্তিক গড়। sonnet 0.95, haiku 0.88। সস্তা মডেলটাকে ঠিকই মনে হয়। এখানে টেবিলে মোট ৪০টা কেস (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "One overall bar per model", bn: "প্রতি মডেলে একটা গড় বার" } }],
    },
    {
      title: { en: "Split by category", bn: "ধরন অনুযায়ী ভাগ করুন" },
      body: {
        en: "Now break the report down by category: short fact 12 cases, policy lookup 18, multi-hop 10. Different models fail in different ways. Use the switch to go back and forth.",
        bn: "এবার রিপোর্ট ধরন অনুযায়ী ভাগ করুন: short fact ১২ কেস, policy lookup ১৮, multi-hop ১০। ভিন্ন মডেল ভিন্নভাবে ভাঙে। সুইচ দিয়ে দুই দৃশ্যের মধ্যে ঘুরে দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "One bar becomes three rows", bn: "একটা বার তিন সারি হলো" } }],
    },
    {
      title: { en: "Haiku fails multi-hop", bn: "haiku multi-hop-এ ব্যর্থ" },
      body: {
        en: "Haiku scores 0.68 on multi-hop, behind sonnet at 0.91, while its overall 0.88 hid that. The cheap model is fine for most traffic and weak for multi-hop. That is a routing decision.",
        bn: "multi-hop-এ haiku পায় 0.68, sonnet-এর 0.91-এর অনেক পেছনে, অথচ তার সামগ্রিক 0.88 সেটা ঢেকে রেখেছিল। সস্তা মডেল বেশিরভাগ ট্রাফিকে ঠিক, multi-hop-এ দুর্বল। এটা একটা routing সিদ্ধান্ত।",
      },
      changed: [{ kind: "change", text: { en: "Haiku multi-hop: 0.68", bn: "haiku-র multi-hop: 0.68" } }],
    },
    {
      title: { en: "Bump a version", bn: "ভার্সন বাড়ান" },
      body: {
        en: "A model version bump is a code change with no diff. Run the same dataset again. In this example, sonnet's multi-hop score moves from 0.91 to 0.79 (example numbers).",
        bn: "model version বাড়ানো মানে diff ছাড়া কোড বদল। একই dataset আবার চালান। এই উদাহরণে sonnet-এর multi-hop স্কোর 0.91 থেকে 0.79-এ নামে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Re-run: same pairs", bn: "আবার রান: একই জোড়া" } }, { kind: "change", text: { en: "Sonnet multi-hop: 0.79", bn: "sonnet-এর multi-hop: 0.79" } }],
    },
    {
      title: { en: "Diff the runs", bn: "রানগুলোর diff দেখুন" },
      body: {
        en: "Diff the two result files by category. Overall moves only 0.03 (example), so the average looks calm. The category diff shows the 0.12 drop on multi-hop: that is the regression.",
        bn: "দুটো ফলাফল ফাইল ধরন অনুযায়ী diff করুন। সামগ্রিক স্কোর মাত্র 0.03 নড়ে (উদাহরণ), তাই গড় শান্ত দেখায়। ধরনের diff-এ multi-hop-এ 0.12 পতন ধরা পড়ে: এটাই regression।",
      },
      changed: [{ kind: "add", text: { en: "Red cell: multi-hop −0.12", bn: "লাল ঘর: multi-hop −0.12" } }],
    },
  ],
  learn: [
    { text: { en: "Why the dataset must stay stable", bn: "dataset কেন স্থিতিশীল থাকতে হবে" }, step: 0 },
    { text: { en: "How one config compares several models", bn: "একটা config কীভাবে কয়েকটা মডেল তুলনা করে" }, step: 1 },
    { text: { en: "How the average hides a failing category", bn: "গড় কীভাবে ব্যর্থ ধরন লুকায়" }, step: 4 },
    { text: { en: "Why a weak category is a routing decision", bn: "দুর্বল ধরন কেন routing সিদ্ধান্ত" }, step: 4 },
    { text: { en: "How a diff by category shows a regression", bn: "ধরন অনুযায়ী diff কীভাবে regression দেখায়" }, step: 6 },
  ],
  recap: {
    en: "The overall score hides the failing category. Break the report down by category, keep the run files, and diff them by category. The re-run numbers here are examples.",
    bn: "সামগ্রিক স্কোর ব্যর্থ ধরনটাকে লুকায়। রিপোর্ট ধরন অনুযায়ী ভাগ করুন, রান ফাইল রাখুন, আর ধরন অনুযায়ী diff করুন। এখানের আবার-রানের সংখ্যাগুলো উদাহরণ।",
  },
};

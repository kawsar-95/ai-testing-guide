import type { VisualDef } from "./defs.ts";

/** The text of the synthetic data visual. The counts are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "synthetic-data-dspy",
  title: { en: "Verify synthetic tests before you trust them", bn: "বিশ্বাস করার আগে synthetic টেস্ট যাচাই করুন" },
  promise: {
    en: "Watch generated questions shrink to a golden set at each check, then switch verification off.",
    bn: "প্রতিটা যাচাইয়ে তৈরি প্রশ্ন কমে golden set-এ নামতে দেখুন, তারপর যাচাই বন্ধ করে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Source documents in", bn: "সোর্স ডকুমেন্ট ঢোকে" },
      body: {
        en: "The pipeline starts from documents you already have. Example numbers: 20 source documents. The page gives no counts.",
        bn: "পাইপলাইন শুরু হয় আপনার হাতে থাকা ডকুমেন্ট থেকে। উদাহরণ সংখ্যা: 20টা সোর্স ডকুমেন্ট। পেজে কোনো সংখ্যা দেওয়া নেই।",
      },
      changed: [{ kind: "add", text: { en: "20 source documents (example)", bn: "20টা সোর্স ডকুমেন্ট (উদাহরণ)" } }],
    },
    {
      title: { en: "Model writes questions", bn: "মডেল প্রশ্ন লেখে" },
      body: {
        en: "A model writes questions that each document answers. Example numbers: 5 per document gives 100 questions.",
        bn: "একটা মডেল প্রতিটা ডকুমেন্টের উত্তর দেয় এমন প্রশ্ন লেখে। উদাহরণ সংখ্যা: ডকুমেন্টপ্রতি 5টা, মোট 100টা প্রশ্ন।",
      },
      changed: [{ kind: "add", text: { en: "Questions: 20 × 5 = 100", bn: "প্রশ্ন: 20 × 5 = 100" } }],
    },
    {
      title: { en: "Second model answers", bn: "দ্বিতীয় মডেল উত্তর দেয়" },
      body: {
        en: "A second model reads the document and answers each question. Two models is on purpose: they fail in different ways.",
        bn: "দ্বিতীয় একটা মডেল ডকুমেন্ট পড়ে প্রতিটা প্রশ্নের উত্তর দেয়। দুটো মডেল ইচ্ছাকৃত: তাদের ব্যর্থতা আলাদা ধরনের।",
      },
      changed: [{ kind: "add", text: { en: "100 answers, not yet checked", bn: "100টা উত্তর, এখনো যাচাই হয়নি" } }],
    },
    {
      title: { en: "Check: supported", bn: "যাচাই: supported" },
      body: {
        en: "Is every claim in the answer in the document? Unsupported pairs are dropped. Example numbers: 85 of 100 stay.",
        bn: "উত্তরের প্রতিটা দাবি কি ডকুমেন্টে আছে? সমর্থন না পাওয়া জোড়া বাদ যায়। উদাহরণ সংখ্যা: 100-এর মধ্যে 85 থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Check 1 of 3: 85 left", bn: "যাচাই 1/3: 85 বাকি" } }],
    },
    {
      title: { en: "Check: answerable", bn: "যাচাই: answerable" },
      body: {
        en: "Does the document actually contain the answer? If not, the item is dropped. Example numbers: 78 stay.",
        bn: "ডকুমেন্টে কি সত্যিই উত্তরটা আছে? না থাকলে আইটেম বাদ যায়। উদাহরণ সংখ্যা: 78 থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Check 2 of 3: 78 left", bn: "যাচাই 2/3: 78 বাকি" } }],
    },
    {
      title: { en: "Check: distinct", bn: "যাচাই: distinct" },
      body: {
        en: "Is this question different from the ones already in the set? Without this, a big set is one question repeated. Example numbers: 52 stay.",
        bn: "এই প্রশ্ন কি সেটে থাকা প্রশ্নগুলো থেকে আলাদা? এটা ছাড়া বড় সেট একই প্রশ্নের পুনরাবৃত্তি। উদাহরণ সংখ্যা: 52 থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Golden set: 52 of 100", bn: "golden set: 100-এর 52" } }],
    },
    {
      title: { en: "Human samples a few dozen", bn: "মানুষ কয়েক ডজন পড়ে" },
      body: {
        en: "A person reads a few dozen items to estimate how often the verifier is wrong. Example numbers: 30 read, 2 wrong, 6.7%.",
        bn: "একজন মানুষ কয়েক ডজন আইটেম পড়ে, যাতে verifier কতবার ভুল করে তা আন্দাজ করা যায়। উদাহরণ সংখ্যা: 30টা পড়া, 2টা ভুল, 6.7%।",
      },
      changed: [{ kind: "add", text: { en: "Sample: 2 wrong of 30", bn: "নমুনা: 30-এ 2টা ভুল" } }],
    },
    {
      title: { en: "Skip verification", bn: "যাচাই বাদ দিন" },
      body: {
        en: "Switch verification off. All 100 items stay in the set, and in the example 48 are wrong or duplicates. A large set, but a bad one.",
        bn: "যাচাই বন্ধ করুন। সব 100টা আইটেম সেটে থেকে যায়, আর উদাহরণে 48টা ভুল বা ডুপ্লিকেট। সেট বড়, কিন্তু খারাপ।",
      },
      changed: [{ kind: "change", text: { en: "No checks: 48 bad items stay", bn: "যাচাই নেই: 48টা খারাপ থেকে যায়" } }],
    },
  ],
  learn: [
    { text: { en: "The four stages of the pipeline", bn: "পাইপলাইনের চারটা ধাপ" }, step: 2 },
    { text: { en: "The three checks: supported, answerable, distinct", bn: "তিনটা যাচাই: supported, answerable, distinct" }, step: 5 },
    { text: { en: "Why a human reads a sample", bn: "কেন মানুষ নমুনা পড়ে" }, step: 6 },
    { text: { en: "Why an unverified set is a liability", bn: "কেন যাচাই না করা সেট একটা দায়" }, step: 7 },
  ],
  recap: {
    en: "Verification turns a large pile of generated cases into a golden set, and a human sample measures the verifier. All counts here are example numbers.",
    bn: "যাচাই তৈরি করা কেসের বড় গাদাকে golden set-এ বদলায়, আর মানুষের নমুনা verifier-কে মাপে। এখানকার সব সংখ্যা উদাহরণ।",
  },
};

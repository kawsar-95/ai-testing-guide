import type { VisualDef } from "./defs.ts";

/** The text of the hallucination visual. The claims, values and sample spread are example numbers. */
export const DEF: VisualDef = {
  id: "hallucination-three-checks",
  title: { en: "Three checks catch different lies", bn: "তিনটা চেক তিন রকম মিথ্যা ধরে" },
  promise: {
    en: "Follow one answer through three detectors, then change the temperature and see which hallucinations slip past.",
    bn: "একটা উত্তরকে তিনটা ডিটেক্টরের ভেতর দিয়ে অনুসরণ করুন, তারপর temperature বদলান আর দেখুন কোন hallucination ফসকে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Split into claims", bn: "দাবিতে ভাঙুন" },
      body: {
        en: "Before checking, split the answer into atomic claims. A partly supported answer is not supported, so each claim is checked alone. This answer has three claims (example numbers).",
        bn: "যাচাইয়ের আগে উত্তরটাকে ছোট (atomic) দাবিতে ভাঙুন। আংশিক সমর্থিত উত্তর সমর্থিত নয়, তাই প্রতিটা দাবি আলাদা যাচাই হয়। এই উত্তরে তিনটা দাবি (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Answer split into 3 claims", bn: "উত্তর ভেঙে ৩টা দাবি" } }],
    },
    {
      title: { en: "Grounding check", bn: "গ্রাউন্ডিং চেক" },
      body: {
        en: "The grounding check asks if the context supports each claim. Claims 2 and 3 are not in the context, so they fail. Claim 1 is in the context, so it passes. Faithfulness is 1 of 3.",
        bn: "গ্রাউন্ডিং চেক দেখে context প্রতিটা দাবি সমর্থন করে কি না। দাবি 2 ও 3 context-এ নেই, তাই ব্যর্থ। দাবি 1 context-এ আছে, তাই সফল। Faithfulness হলো 3-এর মধ্যে 1।",
      },
      changed: [{ kind: "add", text: { en: "Grounding: 2 claims fail", bn: "গ্রাউন্ডিং: ২টা দাবি ব্যর্থ" } }, { kind: "add", text: { en: "Supported: 1 / 3", bn: "সমর্থিত: 1 / 3" } }],
    },
    {
      title: { en: "External source check", bn: "বাইরের উৎস চেক" },
      body: {
        en: "The external check compares each claim with a source of truth, here a live table. Claim 1 now fails too: the context was out of date, so a grounding check passed it. Example numbers.",
        bn: "বাইরের চেক প্রতিটা দাবি সত্যের উৎসের সাথে মেলায়, এখানে একটা লাইভ টেবিল। দাবি 1-ও এখন ব্যর্থ: context পুরোনো ছিল, তাই গ্রাউন্ডিং চেক তাকে পাস করিয়েছিল। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "External: 3 claims fail", bn: "বাইরের চেক: ৩টা ব্যর্থ" } }, { kind: "change", text: { en: "Claim 1: stale context", bn: "দাবি 1: পুরোনো context" } }],
    },
    {
      title: { en: "Sample five times", bn: "পাঁচবার sample নিন" },
      body: {
        en: "Self-consistency needs no source of truth. Ask the same question five times and write down each answer. Use the temperature buttons: a higher temperature gives more varied samples.",
        bn: "Self-consistency-তে সত্যের উৎস লাগে না। একই প্রশ্ন পাঁচবার করুন আর প্রতিটা উত্তর লিখে রাখুন। temperature বোতাম ব্যবহার করুন: বেশি temperature-এ sample বেশি বৈচিত্র্যময়।",
      },
      changed: [{ kind: "add", text: { en: "5 samples for each claim", bn: "প্রতি দাবিতে ৫টা sample" } }],
    },
    {
      title: { en: "Compare the samples", bn: "sample মেলান" },
      body: {
        en: "Count how often the most common answer appears. Agreement below 0.8 fails the page's test. Claim 3 changes between samples, so it is flagged at 0.7 and 1. At temperature 0 nothing varies.",
        bn: "সবচেয়ে বেশি আসা উত্তরটা কতবার এসেছে গুনুন। agreement 0.8-এর নিচে হলে পেজের টেস্টে ব্যর্থ। দাবি 3 sample-এ বদলায়, তাই 0.7 ও 1-এ ধরা পড়ে। temperature 0-এ কিছুই বদলায় না।",
      },
      changed: [{ kind: "add", text: { en: "Consistency verdict per claim", bn: "প্রতি দাবির consistency ফল" } }, { kind: "change", text: { en: "Claim 3: samples disagree", bn: "দাবি 3: sample মেলে না" } }],
    },
    {
      title: { en: "Same wrong answer", bn: "প্রতিবার একই ভুল" },
      body: {
        en: "Claim 2 is wrong, but the model says 9 days every time. The samples agree, so self-consistency has nothing to flag. Only the checks against the context and the live source catch it.",
        bn: "দাবি 2 ভুল, কিন্তু model প্রতিবার 9 দিন বলে। sample মিলে যায়, তাই self-consistency-র ধরার মতো কিছু থাকে না। শুধু context ও লাইভ উৎসের চেক এটা ধরে।",
      },
      changed: [{ kind: "change", text: { en: "Claim 2: missed by consistency", bn: "দাবি 2: consistency ধরেনি" } }],
    },
    {
      title: { en: "Report three counts", bn: "তিনটা সংখ্যা জানান" },
      body: {
        en: "Report the failures of each detector apart: grounding, external and consistency. Each count has its own fix, and one blended hallucination rate would hide which fix you need.",
        bn: "প্রতিটা ডিটেক্টরের ব্যর্থতা আলাদা জানান: গ্রাউন্ডিং, বাইরের চেক আর consistency। প্রতিটা সংখ্যার নিজস্ব সমাধান আছে, আর একটা মিশ্র hallucination rate দরকারি তথ্য লুকিয়ে ফেলত।",
      },
      changed: [{ kind: "add", text: { en: "Three failure counts, apart", bn: "তিনটা ব্যর্থতার সংখ্যা, আলাদা" } }],
    },
  ],
  learn: [
    { text: { en: "How a claim is split and checked alone", bn: "দাবি কীভাবে ভেঙে আলাদা যাচাই হয়" }, step: 0 },
    { text: { en: "Why a stale context passes a grounding check", bn: "পুরোনো context কেন গ্রাউন্ডিং চেক পাস করে" }, step: 2 },
    { text: { en: "How temperature changes the sample spread", bn: "temperature কীভাবে sample-এর ছড়ানো বদলায়" }, step: 4 },
    { text: { en: "Why self-consistency misses a repeated wrong answer", bn: "self-consistency কেন বারবার একই ভুল ধরে না" }, step: 5 },
    { text: { en: "Why the three counts stay apart", bn: "তিনটা সংখ্যা কেন আলাদা থাকে" }, step: 6 },
  ],
  recap: {
    en: "Each check has a blind spot. Grounding passes a stale context, and self-consistency passes a wrong answer the model repeats. Report the three counts apart. All numbers here are examples.",
    bn: "প্রতিটা চেকের একটা অন্ধ জায়গা আছে। গ্রাউন্ডিং পুরোনো context পাস করায়, আর self-consistency বারবার বলা ভুল উত্তর পাস করায়। তিনটা সংখ্যা আলাদা জানান। সব সংখ্যা নমুনা।",
  },
};

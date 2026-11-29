import type { VisualDef } from "./defs.ts";

/** The text of the AI test strategy visual. The numbers come from the page's worked plan. */
export const DEF: VisualDef = {
  id: "ai-test-strategy",
  title: { en: "A plan with no gaps", bn: "ফাঁকহীন একটা প্ল্যান" },
  promise: {
    en: "Fill each risk with a test type and see the gap warning disappear.",
    bn: "প্রতিটা ঝুঁকিতে একটা test type বসান আর দেখুন ফাঁকের সতর্কতা মিলিয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Describe the feature", bn: "feature-টা বর্ণনা করুন" },
      body: {
        en: "Start with what the feature does and what it must never do. Here: a support chatbot that answers from a return-policy knowledge base.",
        bn: "শুরুতে লিখুন feature কী করে আর কী কখনো করবে না। এখানে: রিটার্ন-পলিসির জ্ঞানভান্ডার থেকে উত্তর দেওয়া একটা সাপোর্ট চ্যাটবট।",
      },
      changed: [{ kind: "add", text: { en: "Feature: support chatbot", bn: "feature: সাপোর্ট চ্যাটবট" } }],
    },
    {
      title: { en: "Map the layers", bn: "লেয়ারগুলো ম্যাপ করুন" },
      body: {
        en: "Scope reuses the architecture layers. This plan covers four: prompt builder, model, retriever and output validator. Each layer needs at least one test type.",
        bn: "স্কোপ architecture-এর লেয়ারগুলো আবার ব্যবহার করে। এই প্ল্যান চারটা ধরে: prompt builder, model, retriever আর output validator। প্রতিটা লেয়ারে অন্তত একটা test type লাগে।",
      },
      changed: [{ kind: "add", text: { en: "4 layers in scope", bn: "স্কোপে ৪টা লেয়ার" } }],
    },
    {
      title: { en: "Name the risks", bn: "ঝুঁকির নাম দিন" },
      body: {
        en: "Use the OWASP Top 10 for LLMs as a checklist. Three risks are in scope. LLM06 is out of scope, with a reason: no tools, read-only.",
        bn: "OWASP Top 10 for LLMs checklist হিসেবে ব্যবহার করুন। তিনটা ঝুঁকি স্কোপে। LLM06 কারণসহ স্কোপের বাইরে: কোনো টুল নেই, শুধু পড়া।",
      },
      changed: [{ kind: "add", text: { en: "3 risks in scope", bn: "স্কোপে ৩টা ঝুঁকি" } }, { kind: "add", text: { en: "LLM06 out, with a reason", bn: "LLM06 বাইরে, কারণসহ" } }],
    },
    {
      title: { en: "Map risk to test", bn: "ঝুঁকি থেকে test" },
      body: {
        en: "Give each risk a test type that covers it. The test types are this tutorial's suggestion. A risk with no test type is a gap. Use the switch to add the red team suite.",
        bn: "প্রতিটা ঝুঁকিতে তাকে কভার করা একটা test type দিন। test type-গুলো এই টিউটোরিয়ালের পরামর্শ। test type ছাড়া ঝুঁকি মানে ফাঁক। সুইচ দিয়ে red team suite যোগ করুন।",
      },
      changed: [{ kind: "add", text: { en: "A test type for each risk", bn: "প্রতি ঝুঁকিতে test type" } }, { kind: "add", text: { en: "Gap flag on unmatched risk", bn: "মেলেনি যে ঝুঁকিতে ফাঁক-পতাকা" } }],
    },
    {
      title: { en: "Pick the metrics", bn: "মেট্রিক বেছে নিন" },
      body: {
        en: "Each test type gets a metric that decides pass or fail: faithfulness, hallucination rate, and P95 latency from a load test. A name alone is not enough yet.",
        bn: "প্রতিটা test type-এর একটা metric থাকে যা pass বা fail ঠিক করে: faithfulness, hallucination rate, আর load test থেকে P95 latency। শুধু নামই এখনো যথেষ্ট নয়।",
      },
      changed: [{ kind: "add", text: { en: "3 metrics, no numbers yet", bn: "৩টা metric, এখনো সংখ্যা নেই" } }],
    },
    {
      title: { en: "Set the gate", bn: "gate ঠিক করুন" },
      body: {
        en: "Put a real number on every metric. A metric with no threshold cannot fail a build. The gate blocks the merge when faithfulness is below 0.9.",
        bn: "প্রতিটা metric-এ একটা বাস্তব সংখ্যা বসান। threshold ছাড়া metric build ব্যর্থ করতে পারে না। faithfulness 0.9-এর নিচে গেলে gate merge আটকায়।",
      },
      changed: [{ kind: "change", text: { en: "Metrics with a number: 3 / 3", bn: "সংখ্যাসহ metric: 3 / 3" } }, { kind: "add", text: { en: "Gate: merge blocked", bn: "gate: merge আটকায়" } }],
    },
    {
      title: { en: "Break it: no test", bn: "ভাঙুন: test নেই" },
      body: {
        en: "LLM01 has no red team suite, so it has no test type. The plan shows a gap on paper, before any incident. Switch the suite on and the gap goes.",
        bn: "LLM01-এর red team suite নেই, তাই কোনো test type-ও নেই। প্ল্যান কাগজেই একটা ফাঁক দেখায়, কোনো incident-এর আগেই। suite চালু করলে ফাঁক চলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Risk with no test: 1 gap", bn: "test ছাড়া ঝুঁকি: ১টা ফাঁক" } }],
    },
  ],
  recap: {
    en: "A risk without a test type is a gap you can see on paper before an incident. Name the risks, give each a test type, and put a number on every metric.",
    bn: "test type ছাড়া ঝুঁকি একটা ফাঁক, যা incident-এর আগেই কাগজে দেখা যায়। ঝুঁকির নাম দিন, প্রতিটাকে test type দিন, আর প্রতিটা metric-এ সংখ্যা বসান।",
  },
  learn: [
    { text: { en: "What a plan must answer", bn: "একটা প্ল্যানকে কী উত্তর দিতে হয়" }, step: 1 },
    { text: { en: "How to use OWASP risks as a checklist", bn: "OWASP ঝুঁকি কীভাবে checklist হয়" }, step: 2 },
    { text: { en: "How a risk with no test shows as a gap", bn: "test ছাড়া ঝুঁকি কীভাবে ফাঁক হয়ে দেখা দেয়" }, step: 3 },
    { text: { en: "Why every metric needs a threshold", bn: "প্রতিটা metric-এ কেন threshold লাগে" }, step: 5 },
  ],
};

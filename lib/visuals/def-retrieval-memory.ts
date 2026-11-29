import type { VisualDef } from "./defs.ts";

/** The text of the retrieval-memory visual. The store size, the key rank and k are example numbers. */
export const DEF: VisualDef = {
  id: "retrieval-memory",
  title: { en: "Search, then answer", bn: "আগে খোঁজা, তারপর উত্তর" },
  promise: {
    en: "Follow a question through retriever, store and context, and see a key document get buried.",
    bn: "একটা প্রশ্ন রিট্রিভার, স্টোর আর কনটেক্সটের ভেতর দিয়ে অনুসরণ করুন, আর দেখুন একটা মূল ডকুমেন্ট চাপা পড়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A question arrives", bn: "একটা প্রশ্ন আসে" },
      body: {
        en: "A user asks how to export a test run as CSV. The model has no answer in its weights, so the agent searches a store at run time.",
        bn: "একজন ব্যবহারকারী জিজ্ঞেস করেন, একটা test run কীভাবে CSV হিসেবে export করবেন। উত্তরটা মডেলের weights-এ নেই, তাই এজেন্ট চলার সময় একটা স্টোরে খোঁজে।",
      },
      changed: [{ kind: "add", text: { en: "The question", bn: "প্রশ্নটা" } }],
    },
    {
      title: { en: "Retriever searches", bn: "রিট্রিভার খোঁজে" },
      body: {
        en: "The question goes to the retriever. It searches the store. Here the store has 8 help articles (example numbers).",
        bn: "প্রশ্ন যায় রিট্রিভারের কাছে। সে স্টোর খোঁজে। এখানে স্টোরে ৮টা help article আছে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Store of 8 docs (example)", bn: "৮ ডকের স্টোর (নমুনা)" } }],
    },
    {
      title: { en: "Ranked results return", bn: "র‍্যাঙ্ক করা রেজাল্ট ফেরে" },
      body: {
        en: "The best results come back in ranked order. Use the slider to pick k, the number of top results. The key document is rank 3 here (example).",
        bn: "সেরা রেজাল্ট র‍্যাঙ্ক অনুযায়ী ফেরত আসে। স্লাইডার দিয়ে k বাছুন, মানে কয়টা শীর্ষ রেজাল্ট নেবেন। এখানে মূল ডকুমেন্ট র‍্যাঙ্ক 3 (নমুনা)।",
      },
      changed: [{ kind: "add", text: { en: "Ranks, top k kept", bn: "র‍্যাঙ্ক, শীর্ষ k রাখা" } }, { kind: "add", text: { en: "Key doc at rank 3", bn: "মূল ডক র‍্যাঙ্ক 3-এ" } }],
    },
    {
      title: { en: "Build the context", bn: "কনটেক্সট বানানো" },
      body: {
        en: "The agent copies the results into its context: question plus results. The model reads this one list. A larger k makes the list longer.",
        bn: "এজেন্ট রেজাল্টগুলো কনটেক্সটে কপি করে: প্রশ্ন আর রেজাল্ট। মডেল এই একটা তালিকাই পড়ে। k বড় হলে তালিকা লম্বা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Context = question + results", bn: "কনটেক্সট = প্রশ্ন + রেজাল্ট" } }],
    },
    {
      title: { en: "Model answers", bn: "মডেল উত্তর দেয়" },
      body: {
        en: "The model answers and names the document it used. If the key document is not in the context, it cannot use it. Models read the start and end best.",
        bn: "মডেল উত্তর দেয় আর কোন ডকুমেন্ট ব্যবহার করল তা জানায়। মূল ডকুমেন্ট কনটেক্সটে না থাকলে সে ব্যবহার করতে পারে না। মডেল শুরু আর শেষ সবচেয়ে ভালো পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Answer names a doc", bn: "উত্তরে একটা ডকের নাম" } }, { kind: "add", text: { en: "Strong start and end", bn: "শুরু আর শেষ শক্ত" } }],
    },
    {
      title: { en: "A writer edits", bn: "লেখক একটা বদলান" },
      body: {
        en: "A writer edits one help article. No training is needed: the next search finds the new text, and the answer uses it.",
        bn: "একজন লেখক একটা help article বদলান। ট্রেনিং লাগে না: পরের খোঁজায় নতুন লেখা আসে, আর উত্তর সেটাই ব্যবহার করে।",
      },
      changed: [{ kind: "change", text: { en: "Key doc has new text", bn: "মূল ডকে নতুন লেখা" } }],
    },
    {
      title: { en: "Break it: bury it", bn: "ভাঙুন: চাপা দিন" },
      body: {
        en: "Raise k. The key document moves to the middle of a long list, where models do worse. The answer may skip it. This effect is from the page; the states are examples.",
        bn: "k বাড়ান। মূল ডকুমেন্ট লম্বা তালিকার মাঝখানে চলে যায়, যেখানে মডেল খারাপ করে। উত্তর সেটা বাদ দিতে পারে। প্রভাবটা পেজ থেকে; অবস্থাগুলো নমুনা।",
      },
      changed: [{ kind: "change", text: { en: "Key doc in the middle", bn: "মূল ডক মাঝখানে" } }, { kind: "add", text: { en: "Weak middle of the context", bn: "কনটেক্সটের দুর্বল মাঝখান" } }],
    },
  ],
  recap: {
    en: "More results help the search find the key document, but a long list can bury it in the middle. Test with the key document among many similar ones. The numbers here are examples.",
    bn: "বেশি রেজাল্ট খোঁজায় মূল ডকুমেন্ট পেতে সাহায্য করে, কিন্তু লম্বা তালিকা সেটাকে মাঝখানে চাপা দিতে পারে। অনেক একই রকম ডকুমেন্টের মধ্যে মূল ডক রেখে test করুন। এখানের সংখ্যাগুলো নমুনা।",
  },
  learn: [
    { text: { en: "The loop: question, retriever, store, model", bn: "লুপ: প্রশ্ন, রিট্রিভার, স্টোর, মডেল" }, step: 1 },
    { text: { en: "Context = question + ranked results", bn: "কনটেক্সট = প্রশ্ন + র‍্যাঙ্ক করা রেজাল্ট" }, step: 3 },
    { text: { en: "Edit the store, no new training", bn: "স্টোর বদলান, নতুন ট্রেনিং ছাড়াই" }, step: 5 },
    { text: { en: "Why more results can hide the key doc", bn: "বেশি রেজাল্টে কেন মূল ডক হারায়" }, step: 6 },
  ],
};

import type { VisualDef } from "./defs.ts";

/** The text of the semantic-memory visual. */
export const DEF: VisualDef = {
  id: "semantic-memory",
  title: { en: "Facts that survive a session", bn: "সেশন পেরিয়েও টিকে থাকা fact" },
  promise: {
    en: "Save a fact in session 1, use it in session 2, then update it without duplicates.",
    bn: "সেশন 1-এ একটা fact সেভ করুন, সেশন 2-এ ব্যবহার করুন, তারপর duplicate ছাড়া সেটা আপডেট করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "User states facts", bn: "ব্যবহারকারী fact বলেন" },
      body: {
        en: "Session 1. The user says: the team runs API tests with pytest and uses the staging server. These are facts, not events. This is the tutorial's own example.",
        bn: "সেশন 1। ব্যবহারকারী বলেন: টিম pytest দিয়ে API test চালায় আর staging সার্ভার ব্যবহার করে। এগুলো fact, ঘটনা নয়। এটা tutorial-এর নিজের উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Session 1: two facts said", bn: "সেশন 1: দুটো fact বলা হলো" } }],
    },
    {
      title: { en: "Write to memory", bn: "মেমরিতে লিখুন" },
      body: {
        en: "The chatbot writes both facts to its memory. The memory lives in the application, not in the model. The count is 2 facts stored (example numbers).",
        bn: "chatbot দুটো fact-ই তার মেমরিতে লেখে। মেমরি থাকে application-এ, model-এ নয়। জমানো fact 2টা (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Memory: 2 facts", bn: "মেমরি: 2টা fact" } }],
    },
    {
      title: { en: "Read memory first", bn: "আগে মেমরি পড়ুন" },
      body: {
        en: "A week later, session 2. The user asks how to rerun only the failed tests. The chatbot reads its memory file first.",
        bn: "এক সপ্তাহ পরে, সেশন 2। ব্যবহারকারী জিজ্ঞেস করেন শুধু failed test কীভাবে আবার চালাবেন। chatbot আগে তার মেমরি file পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Session 2: memory is read", bn: "সেশন 2: মেমরি পড়া হলো" } }],
    },
    {
      title: { en: "Answer uses pytest", bn: "উত্তরে pytest" },
      body: {
        en: "The chatbot answers with the pytest option, not a general answer. This is how semantic memory makes answers personal.",
        bn: "chatbot সাধারণ উত্তর না দিয়ে pytest-এর option দিয়ে উত্তর দেয়। semantic memory এভাবেই উত্তরকে ব্যক্তিগত করে।",
      },
      changed: [{ kind: "add", text: { en: "Answer uses the pytest fact", bn: "উত্তর pytest fact ব্যবহার করে" } }],
    },
    {
      title: { en: "A fact changes", bn: "একটা fact বদলায়" },
      body: {
        en: "The user says: we moved to a new runner last month. Now the old fact, pytest, is out of date. The chatbot must decide what to do with it.",
        bn: "ব্যবহারকারী বলেন: গত মাসে আমরা নতুন runner-এ গেছি। এখন পুরনো fact, pytest, আর ঠিক নয়। chatbot-কে ঠিক করতে হবে এটা নিয়ে কী করবে।",
      },
      changed: [{ kind: "add", text: { en: "User: new runner", bn: "ব্যবহারকারী: নতুন runner" } }],
    },
    {
      title: { en: "Update or insert", bn: "আপডেট নাকি insert" },
      body: {
        en: "Use the switch. Update replaces the old fact: 2 facts, no conflict. Insert only keeps the old fact too: 3 facts, 2 of them disagree about the test tool.",
        bn: "সুইচ ব্যবহার করুন। আপডেট পুরনো fact বদলে দেয়: 2টা fact, বিরোধ নেই। শুধু insert করলে পুরনোটাও থাকে: 3টা fact, তার 2টা test tool নিয়ে একমত নয়।",
      },
      changed: [{ kind: "change", text: { en: "Update: old fact replaced", bn: "আপডেট: পুরনো fact বদলাল" } }, { kind: "change", text: { en: "Insert only: 2 facts disagree", bn: "শুধু insert: 2টা fact অমিল" } }],
    },
    {
      title: { en: "Next answer", bn: "পরের উত্তর" },
      body: {
        en: "In the next session the chatbot reads memory again. With an update there is one answer: the new runner. With insert only there are two possible answers, and the result depends on which fact is read.",
        bn: "পরের সেশনে chatbot আবার মেমরি পড়ে। আপডেট করলে উত্তর একটাই: নতুন runner। শুধু insert করলে দুটো সম্ভাব্য উত্তর, আর ফল নির্ভর করে কোন fact পড়া হলো তার ওপর।",
      },
      changed: [{ kind: "change", text: { en: "Update: one clear answer", bn: "আপডেট: একটাই পরিষ্কার উত্তর" } }, { kind: "change", text: { en: "Insert only: two answers", bn: "শুধু insert: দুটো উত্তর" } }],
    },
  ],
  learn: [
    { text: { en: "How a fact is saved and read back", bn: "fact কীভাবে সেভ হয় আর ফেরত পড়া হয়" }, step: 3 },
    { text: { en: "Why a later session can use a fact", bn: "পরের সেশন কেন fact ব্যবহার করতে পারে" }, step: 2 },
    { text: { en: "How insert only makes conflicting facts", bn: "শুধু insert কীভাবে বিরোধী fact বানায়" }, step: 5 },
    { text: { en: "Why a test needs more than one session", bn: "টেস্টে কেন একাধিক সেশন লাগে" }, step: 6 },
  ],
  recap: {
    en: "A fact saved in session 1 can be used in session 2. When a fact changes, the chatbot should update it. Insert only leaves two facts that disagree. The counts are example numbers.",
    bn: "সেশন 1-এ সেভ করা fact সেশন 2-এ কাজে লাগে। fact বদলালে chatbot-এর উচিত সেটা আপডেট করা। শুধু insert করলে দুটো অমিল fact থেকে যায়। সংখ্যাগুলো উদাহরণের।",
  },
};

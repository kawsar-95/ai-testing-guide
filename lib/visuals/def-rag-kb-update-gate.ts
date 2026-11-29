import type { VisualDef } from "./defs.ts";

/** The text of the knowledge base update gate visual. The counts are example numbers. */
export const DEF: VisualDef = {
  id: "rag-kb-update-gate",
  title: { en: "A knowledge base update hits the gate", bn: "একটা knowledge base আপডেট গেটে আটকায়" },
  promise: {
    en: "Change one document and watch generated scenarios run and block the deploy on a failure.",
    bn: "একটা ডকুমেন্ট বদলান আর দেখুন তৈরি করা সিনারিও চলে এবং একটা ব্যর্থতায় ডেপ্লয় আটকে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A document changes", bn: "একটা ডকুমেন্ট বদলায়" },
      body: {
        en: "A knowledge base update is a deploy with no diff. One document is added, changed, or removed, and nobody can see what it broke.",
        bn: "knowledge base আপডেট মানে diff ছাড়া একটা ডেপ্লয়। একটা ডকুমেন্ট যোগ, বদল বা বাদ যায়, আর কী ভাঙল কেউ দেখতে পায় না।",
      },
      changed: [{ kind: "add", text: { en: "1 document changed", bn: "১টি ডকুমেন্ট বদলেছে" } }],
    },
    {
      title: { en: "Scan makes scenarios", bn: "স্ক্যান সিনারিও বানায়" },
      body: {
        en: "Giskard's quality scan builds scenarios from the new knowledge base. max_scenarios is a total budget split across generators. Each scenario is tagged llm, retrieval, or history. Example numbers: 20 in all.",
        bn: "Giskard-এর quality scan নতুন knowledge base থেকে সিনারিও বানায়। max_scenarios হলো মোট বাজেট, যা জেনারেটরদের মধ্যে ভাগ হয়। প্রতিটা সিনারিওতে llm, retrieval বা history ট্যাগ থাকে। নমুনা সংখ্যা: মোট 20।",
      },
      changed: [{ kind: "add", text: { en: "20 tagged scenarios (example)", bn: "20টি ট্যাগ করা সিনারিও (নমুনা)" } }],
    },
    {
      title: { en: "App answers each one", bn: "অ্যাপ প্রতিটার উত্তর দেয়" },
      body: {
        en: "The RAG pipeline answers every generated question, through the real app. The scan only asks. It does not judge yet.",
        bn: "RAG pipeline প্রতিটা তৈরি করা প্রশ্নের উত্তর দেয়, আসল অ্যাপের ভেতর দিয়ে। স্ক্যান শুধু প্রশ্ন করে, এখনো বিচার করে না।",
      },
      changed: [{ kind: "add", text: { en: "20 answers from the real app", bn: "আসল অ্যাপ থেকে 20টি উত্তর" } }],
    },
    {
      title: { en: "Judge scores pass or fail", bn: "জাজ পাস বা ফেল দেয়" },
      body: {
        en: "The scan's LLM judge scores each answer pass or fail. Example numbers: 17 pass and 3 fail after this update.",
        bn: "স্ক্যানের LLM judge প্রতিটা উত্তরে পাস বা ফেল দেয়। নমুনা সংখ্যা: এই আপডেটের পর 17টি পাস, 3টি ফেল।",
      },
      changed: [{ kind: "add", text: { en: "Pass 17, fail 3 (example)", bn: "পাস 17, ফেল 3 (নমুনা)" } }],
    },
    {
      title: { en: "Group by tag", bn: "ট্যাগ ধরে ভাগ করুন" },
      body: {
        en: "Results are grouped by component tag. Here all 3 failures are tagged retrieval. A tag only says what a scenario was designed to test. It does not prove the cause, so read the trace.",
        bn: "ফলাফল component ট্যাগ ধরে ভাগ হয়। এখানে 3টি ব্যর্থতাই retrieval ট্যাগের। ট্যাগ শুধু বলে সিনারিও কী টেস্ট করতে বানানো। এটা কারণ প্রমাণ করে না, তাই trace পড়ুন।",
      },
      changed: [{ kind: "add", text: { en: "retrieval: 3 failed", bn: "retrieval: 3টি ব্যর্থ" } }],
    },
    {
      title: { en: "Gate blocks the deploy", bn: "গেট ডেপ্লয় আটকায়" },
      body: {
        en: "Compare to the threshold: if any scenario failed, block; if none, deploy. Three failed, so the update does not go live.",
        bn: "threshold-এর সাথে মেলান: একটা সিনারিও ফেল করলেই আটকে দিন, একটাও না করলে ডেপ্লয়। তিনটা ফেল করেছে, তাই আপডেট লাইভ হয় না।",
      },
      changed: [{ kind: "change", text: { en: "Gate: block", bn: "গেট: block" } }],
    },
    {
      title: { en: "Fix, rerun, gate opens", bn: "ঠিক করুন, আবার চালান" },
      body: {
        en: "After a fix the suite runs again on the new knowledge base. None fail, so the gate lets it deploy. Now try the hand-written set: it passes, and never saw the change.",
        bn: "ঠিক করার পর suite নতুন knowledge base-এ আবার চলে। কোনোটা ফেল করে না, তাই গেট ডেপ্লয় করতে দেয়। এবার হাতে-লেখা সেট চেষ্টা করুন: সেটা পাস করে, কিন্তু পরিবর্তন দেখেইনি।",
      },
      changed: [{ kind: "change", text: { en: "Gate: deploy", bn: "গেট: deploy" } }, { kind: "add", text: { en: "Try the hand-written set", bn: "হাতে-লেখা সেট চেষ্টা করুন" } }],
    },
  ],
  learn: [
    { text: { en: "Why a knowledge base update needs a test run", bn: "knowledge base আপডেটে কেন টেস্ট চালাতে হয়" }, step: 0 },
    { text: { en: "How the scan tags scenarios llm, retrieval, history", bn: "স্ক্যান কীভাবে সিনারিওতে ট্যাগ বসায়" }, step: 1 },
    { text: { en: "What a tag does and does not prove", bn: "একটা ট্যাগ কী প্রমাণ করে, কী করে না" }, step: 4 },
    { text: { en: "The gate: any failure blocks the deploy", bn: "গেট: একটা ব্যর্থতাই ডেপ্লয় আটকায়" }, step: 5 },
    { text: { en: "Why a stale hand-written set misses the change", bn: "পুরনো হাতে-লেখা সেট কেন পরিবর্তন ধরে না" }, step: 6 },
  ],
  recap: {
    en: "The generated set finds what the update broke and the gate blocks the deploy. A hand-written set of 20 would pass and miss it. The counts are example numbers.",
    bn: "তৈরি করা সেট আপডেটের ভাঙা জিনিস খুঁজে পায় আর গেট ডেপ্লয় আটকায়। হাতে-লেখা 20টির সেট পাস করত আর এটা মিস করত। সংখ্যাগুলো নমুনা।",
  },
};

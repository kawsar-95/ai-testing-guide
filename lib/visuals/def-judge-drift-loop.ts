import type { VisualDef } from "./defs.ts";

/** The text of the judge-drift visual. The run counts and percentages are example numbers. */
export const DEF: VisualDef = {
  id: "judge-drift-loop",
  title: { en: "A judge that drifts, and how to pin it", bn: "যে judge সরে যায়, আর তাকে কীভাবে পিন করবেন" },
  promise: {
    en: "Run the same output through a judge many times and watch the verdict wobble until you fix the rubric.",
    bn: "একই আউটপুট judge-এর কাছে বারবার পাঠান, আর rubric ঠিক না করা পর্যন্ত রায় দুলতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Build the judge prompt", bn: "judge prompt বানান" },
      body: {
        en: "A model-graded assertion starts by building the judge prompt: the rubric plus the output to grade. Here the output is a return-policy answer. The rubric is the test.",
        bn: "model-graded assertion শুরু হয় judge prompt বানিয়ে: rubric আর যে আউটপুট নম্বর পাবে সেটা। এখানে আউটপুট একটা রিটার্ন নীতির উত্তর। rubric-টাই টেস্ট।",
      },
      changed: [{ kind: "add", text: { en: "Output and rubric go to the judge", bn: "আউটপুট আর rubric judge-এর কাছে" } }],
    },
    {
      title: { en: "Call the judge", bn: "judge-কে ডাকুন" },
      body: {
        en: "The second step is to call the judge model. It is a model too, so each call is one model call. A verdict comes back: PASS for this first run.",
        bn: "দ্বিতীয় ধাপ হলো judge model-কে ডাকা। সেও একটা model, তাই প্রতিটা ডাক একটা model call। একটা রায় ফেরে: প্রথম রানে PASS।",
      },
      changed: [{ kind: "add", text: { en: "First verdict: PASS", bn: "প্রথম রায়: PASS" } }, { kind: "add", text: { en: "Model calls: 1", bn: "মডেল কল: 1" } }],
    },
    {
      title: { en: "Parse one word", bn: "একটা শব্দ parse করুন" },
      body: {
        en: "The third step is parsing, the weak point. Free text like “mostly correct” is not a result. Force one word plus a reason, and count anything else as a fail. Then record the reason.",
        bn: "তৃতীয় ধাপ parse করা, দুর্বল জায়গা। “মোটামুটি সঠিক”-এর মতো free text ফলাফল নয়। একটা শব্দ আর একটা কারণ বাধ্য করুন, অন্য সবকিছু fail ধরুন। তারপর কারণটা রেখে দিন।",
      },
      changed: [{ kind: "change", text: { en: "Free text counts as FAIL", bn: "free text মানে FAIL" } }],
    },
    {
      title: { en: "Run it again", bn: "আবার চালান" },
      body: {
        en: "Same output, same rubric, run again. The judge is a model, so the verdict can change. With the vague rubric, run 3 flips to FAIL. These run counts are example numbers.",
        bn: "একই আউটপুট, একই rubric, আবার চালান। judge একটা model, তাই রায় বদলাতে পারে। অস্পষ্ট rubric-এ ৩য় রানে FAIL হয়ে যায়। এই রানের সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Runs 2 and 3 (example)", bn: "২য় ও ৩য় রান (উদাহরণ)" } }, { kind: "change", text: { en: "Same output flips to FAIL", bn: "একই আউটপুট FAIL হয়" } }],
    },
    {
      title: { en: "Vague rubric wobbles", bn: "অস্পষ্ট rubric দোলে" },
      body: {
        en: "Ten runs of the same output. “Appropriate and helpful” leaves the judge to decide what appropriate means, so it passes 7 times and fails 3 (example numbers, about a 30% flip rate).",
        bn: "একই আউটপুটের দশটা রান। “উপযুক্ত ও সহায়ক” বললে judge-কেই ঠিক করতে হয় উপযুক্ত মানে কী, তাই ৭ বার পাস আর ৩ বার ফেল (উদাহরণ, প্রায় 30% ওলটপালট)।",
      },
      changed: [{ kind: "add", text: { en: "Pass rate 7 / 10 (example)", bn: "পাস হার 7 / 10 (উদাহরণ)" } }],
    },
    {
      title: { en: "Pin it down", bn: "পিন করে দিন" },
      body: {
        en: "Switch on the fixes: a binary rubric with a quoted phrase, a pinned judge model id, and a low temperature. The same output now passes every run (example numbers, about a 2% flip rate).",
        bn: "সমাধানগুলো চালু করুন: quote করা বাক্য সহ বাইনারি rubric, পিন করা judge model id, আর কম temperature। একই আউটপুট এখন প্রতি রানে পাস (উদাহরণ, প্রায় 2% ওলটপালট)।",
      },
      changed: [{ kind: "change", text: { en: "Fixes applied: 3 of 3", bn: "প্রয়োগ করা সমাধান: 3 / 3" } }, { kind: "change", text: { en: "Pass rate steady", bn: "পাস হার স্থির" } }],
    },
    {
      title: { en: "Test the judge", bn: "judge-কে টেস্ট করুন" },
      body: {
        en: "A judge test feeds the judge known-good and known-bad outputs and checks it sorts them right. It is a test of the test. Here: 20 known outputs and a bar of 95% (example numbers).",
        bn: "judge test-এ judge-কে known-good আর known-bad আউটপুট দেওয়া হয়, আর দেখা হয় সে ঠিক ভাগ করে কি না। এটা টেস্টের টেস্ট। এখানে: ২০টা পরিচিত আউটপুট, সীমা 95% (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "Judge test: 20 known cases", bn: "judge test: ২০টা পরিচিত কেস" } }],
    },
    {
      title: { en: "The test catches drift", bn: "টেস্ট ড্রিফট ধরে" },
      body: {
        en: "The vague judge sorts only 15 of 20 right, under the bar, so the test fails. The pinned judge sorts 19 of 20 and passes. Without this test, a broken judge can quietly turn the suite green.",
        bn: "অস্পষ্ট judge ২০টার মধ্যে মাত্র 15টা ঠিক করে, সীমার নিচে, তাই টেস্ট ব্যর্থ। পিন করা judge 19টা ঠিক করে, পাস। এই টেস্ট না থাকলে ভাঙা judge নীরবে suite সবুজ করে দিতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Vague judge fails the bar", bn: "অস্পষ্ট judge সীমা পায় না" } }, { kind: "change", text: { en: "Pinned judge meets the bar", bn: "পিন করা judge সীমা পায়" } }],
    },
  ],
  learn: [
    { text: { en: "The four steps of a model-graded check", bn: "model-graded চেকের চারটা ধাপ" }, step: 2 },
    { text: { en: "Why the same output can flip", bn: "একই আউটপুট কেন বদলায়" }, step: 3 },
    { text: { en: "What fixes a drifting judge", bn: "সরে যাওয়া judge কীসে ঠিক হয়" }, step: 5 },
    { text: { en: "Why you test the judge itself", bn: "judge-কেই কেন টেস্ট করবেন" }, step: 7 },
  ],
  recap: {
    en: "A judge is a model, so the same output can pass and fail. A binary rubric, a pinned model and a low temperature steady it. A judge test with known outputs catches drift. The numbers are examples.",
    bn: "judge একটা model, তাই একই আউটপুট পাস আর ফেল দুটোই হতে পারে। বাইনারি rubric, পিন করা model আর কম temperature তাকে স্থির করে। পরিচিত আউটপুটের judge test ড্রিফট ধরে। সংখ্যাগুলো উদাহরণ।",
  },
};

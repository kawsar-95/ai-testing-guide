import type { VisualDef } from "./defs.ts";

/** The text of the AI data analysis visual. All counts are example numbers. */
export const DEF: VisualDef = {
  id: "ai-data-analysis",
  title: { en: "Ask a CSV, then check the code", bn: "CSV-কে জিজ্ঞেস করুন, তারপর কোড যাচাই করুন" },
  promise: {
    en: "Follow a question from CSV to chart, then turn the check on and see where a wrong answer hides.",
    bn: "একটা প্রশ্নকে CSV থেকে চার্ট পর্যন্ত অনুসরণ করুন, তারপর যাচাই চালু করুন আর দেখুন ভুল উত্তর কোথায় লুকায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Load the CSV", bn: "CSV লোড করুন" },
      body: {
        en: "You upload a CSV export of test results to the AI tool. In this example the file has 500 rows (example numbers).",
        bn: "আপনি টেস্ট রেজাল্টের একটা CSV এক্সপোর্ট AI টুলে আপলোড করেন। এই উদাহরণে ফাইলে 500টা সারি আছে (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "results.csv: 500 rows (example)", bn: "results.csv: 500 সারি (উদাহরণ)" } }],
    },
    {
      title: { en: "Ask in plain words", bn: "সাধারণ ভাষায় প্রশ্ন" },
      body: {
        en: "You ask a clear question: group the failed tests by suite and count them. Name the filter and the output.",
        bn: "আপনি একটা স্পষ্ট প্রশ্ন করেন: ফেল করা টেস্টগুলো suite অনুযায়ী ভাগ করে গোনো। ফিল্টার আর আউটপুট বলে দিন।",
      },
      changed: [{ kind: "add", text: { en: "Question: failed tests by suite", bn: "প্রশ্ন: suite ধরে ফেল করা টেস্ট" } }],
    },
    {
      title: { en: "AI writes code", bn: "AI কোড লেখে" },
      body: {
        en: "Behind the answer there is usually code. The AI writes Python that groups the rows. Some tools show you this code.",
        bn: "উত্তরের পেছনে সাধারণত কোড থাকে। AI সারিগুলো গ্রুপ করার Python কোড লেখে। কিছু টুল এই কোড আপনাকে দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Code: group by suite", bn: "কোড: suite ধরে গ্রুপ" } }],
    },
    {
      title: { en: "Code runs", bn: "কোড চলে" },
      body: {
        en: "The code runs in a sandbox, a closed space. It reads the 500 rows and counts the failed tests in each group.",
        bn: "কোড একটা sandbox-এ চলে, যা একটা বন্ধ জায়গা। সে 500টা সারি পড়ে আর প্রতিটা গ্রুপে ফেল করা টেস্ট গোনে।",
      },
      changed: [{ kind: "add", text: { en: "Sandbox runs the code", bn: "sandbox কোড চালায়" } }],
    },
    {
      title: { en: "Answer and chart", bn: "উত্তর ও চার্ট" },
      body: {
        en: "You get an answer and a bar chart: three suite groups, 58 failures in all. It looks right. These are example numbers.",
        bn: "আপনি একটা উত্তর ও বার চার্ট পান: তিনটা suite গ্রুপ, মোট 58টা ফেল। দেখতে ঠিকই লাগে। এগুলো উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Chart: groups sum to 58", bn: "চার্ট: গ্রুপের যোগফল 58" } }],
    },
    {
      title: { en: "Count one by hand", bn: "একটা হাতে গুনুন" },
      body: {
        en: "Filter the raw file yourself and count all failed tests: 62 in this example. The groups say 58. The gap is 4. Turn the check off to skip this.",
        bn: "মূল ফাইল নিজে ফিল্টার করে সব ফেল করা টেস্ট গুনুন: এই উদাহরণে 62। গ্রুপ বলছে 58। ফারাক 4। এটা বাদ দিতে যাচাই বন্ধ করুন।",
      },
      changed: [{ kind: "add", text: { en: "Your count: 62", bn: "আপনার গোনা: 62" } }, { kind: "change", text: { en: "Groups 58, gap 4", bn: "গ্রুপ 58, ফারাক 4" } }],
    },
    {
      title: { en: "Read the code", bn: "কোড পড়ুন" },
      body: {
        en: "Reading the code shows a group that was dropped: 4 rows with a blank suite. Fix it and the groups sum to 62. With the check off, the wrong chart is shared.",
        bn: "কোড পড়লে একটা বাদ পড়া গ্রুপ ধরা পড়ে: suite ফাঁকা এমন 4টা সারি। ঠিক করলে গ্রুপের যোগফল 62 হয়। যাচাই বন্ধ থাকলে ভুল চার্টটাই শেয়ার হয়।",
      },
      changed: [{ kind: "add", text: { en: "Blank suite: 4 rows", bn: "ফাঁকা suite: 4টা সারি" } }, { kind: "change", text: { en: "Groups now sum to 62", bn: "গ্রুপের যোগফল এখন 62" } }],
    },
    {
      title: { en: "Chart goes stale", bn: "চার্ট পুরোনো হয়" },
      body: {
        en: "A chart that Gemini inserts in Sheets does not follow later data changes. Here a new export has 540 rows (example). Make the chart again.",
        bn: "Sheets-এ Gemini যে চার্ট বসায়, তা পরের ডেটা পরিবর্তন অনুসরণ করে না। এখানে নতুন এক্সপোর্টে 540টা সারি (উদাহরণ)। চার্ট আবার বানান।",
      },
      changed: [{ kind: "add", text: { en: "Chart does not update", bn: "চার্ট আপডেট হয় না" } }, { kind: "change", text: { en: "New export: 540 rows", bn: "নতুন এক্সপোর্ট: 540 সারি" } }],
    },
  ],
  learn: [
    { text: { en: "How a CSV question becomes a chart", bn: "CSV-র প্রশ্ন কীভাবে চার্ট হয়" }, step: 4 },
    { text: { en: "Why there is code behind the answer", bn: "উত্তরের পেছনে কেন কোড থাকে" }, step: 2 },
    { text: { en: "Why you count one number by hand", bn: "কেন একটা সংখ্যা হাতে গুনবেন" }, step: 5 },
    { text: { en: "How a dropped group hides in a chart", bn: "চার্টে বাদ পড়া গ্রুপ কীভাবে লুকায়" }, step: 6 },
    { text: { en: "Why a Gemini chart in Sheets goes stale", bn: "Sheets-এর Gemini চার্ট কেন পুরোনো হয়" }, step: 7 },
  ],
  recap: {
    en: "The AI answers with code you can read. Count one number by hand: here the groups said 58 and the raw file said 62. The counts are examples.",
    bn: "AI এমন কোড দিয়ে উত্তর দেয় যা আপনি পড়তে পারেন। একটা সংখ্যা হাতে গুনুন: এখানে গ্রুপ বলল 58, মূল ফাইল বলল 62। সংখ্যাগুলো উদাহরণ।",
  },
};

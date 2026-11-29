import type { VisualDef } from "./defs.ts";

/** The text of the bug life cycle visual. */
export const DEF: VisualDef = {
  id: "fundamentals-test-cases-bugs",
  title: { en: "A bug moves through its states", bn: "একটা বাগ তার ধাপগুলো পার হয়" },
  promise: {
    en: "Push one bug through New to Closed, and take the Reopen branch.",
    bn: "একটা বাগকে New থেকে Closed পর্যন্ত নিয়ে যান, আর Reopen শাখাটাও দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Log the bug", bn: "বাগ লগ করুন" },
      body: {
        en: "During test execution a tester sees a failure and logs a bug. Its state is New. Nobody has reviewed it yet.",
        bn: "টেস্ট চালানোর সময় টেস্টার একটা ব্যর্থতা দেখে বাগ লগ করেন। এর অবস্থা New। কেউ এখনো এটা দেখেননি।",
      },
      changed: [{ kind: "add", text: { en: "State: New", bn: "অবস্থা: New" } }],
    },
    {
      title: { en: "Triage: Open", bn: "ট্রিয়াজ: Open" },
      body: {
        en: "The team accepts the bug and gives it to a developer. Its state is now Open.",
        bn: "টিম বাগটা মেনে নিয়ে একজন ডেভেলপারকে দেয়। এখন এর অবস্থা Open।",
      },
      changed: [{ kind: "change", text: { en: "New becomes Open", bn: "New হয়ে গেল Open" } }],
    },
    {
      title: { en: "Developer fixes it", bn: "ডেভেলপার ঠিক করে" },
      body: {
        en: "The developer says the fix is done and is in a build. Its state is Fixed. Fixed is not Closed yet.",
        bn: "ডেভেলপার বলে ফিক্স শেষ, আর তা একটা বিল্ডে আছে। এর অবস্থা Fixed। Fixed মানে এখনো Closed নয়।",
      },
      changed: [{ kind: "change", text: { en: "Open becomes Fixed", bn: "Open হয়ে গেল Fixed" } }, { kind: "add", text: { en: "Not closed yet", bn: "এখনো বন্ধ নয়" } }],
    },
    {
      title: { en: "Tester retests", bn: "টেস্টার আবার টেস্ট করে" },
      body: {
        en: "The tester runs the failed test again on the new build. This is confirmation testing. Its state is Retest.",
        bn: "টেস্টার নতুন বিল্ডে ব্যর্থ টেস্টটা আবার চালায়। এটাই কনফার্মেশন টেস্টিং। এর অবস্থা Retest।",
      },
      changed: [{ kind: "change", text: { en: "Fixed becomes Retest", bn: "Fixed হয়ে গেল Retest" } }],
    },
    {
      title: { en: "Pass or fail", bn: "পাস নাকি ব্যর্থ" },
      body: {
        en: "Use the switch. If the retest passes, the fix is confirmed and the bug is Closed. If it fails, the failure still occurs and the bug goes to Reopen.",
        bn: "সুইচ ব্যবহার করুন। রিটেস্ট পাস করলে ফিক্স নিশ্চিত হয় আর বাগ Closed হয়। ব্যর্থ হলে ব্যর্থতা এখনো ঘটে, আর বাগ যায় Reopen-এ।",
      },
      changed: [{ kind: "add", text: { en: "Retest: Closed or Reopen", bn: "রিটেস্ট: Closed বা Reopen" } }, { kind: "change", text: { en: "Closed: 0 / 1 or 1 / 1", bn: "Closed: 0 / 1 বা 1 / 1" } }],
    },
    {
      title: { en: "After the retest", bn: "রিটেস্টের পর" },
      body: {
        en: "Only a passing retest closes a bug. A Reopen bug goes back to Fixed and is retested again. The counts are example numbers.",
        bn: "শুধু পাস করা রিটেস্টই বাগ বন্ধ করে। Reopen বাগ আবার Fixed-এ ফেরে এবং আবার রিটেস্ট হয়। সংখ্যাগুলো নমুনা (example) সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Reopen goes back to Fixed", bn: "Reopen ফেরে Fixed-এ" } }],
    },
    {
      title: { en: "Side exits", bn: "পাশের বেরোনোর পথ" },
      body: {
        en: "Not every bug gets fixed. A New bug can go to Rejected: the team decides it is not a defect. An Open bug can go to Deferred: it waits for a later release.",
        bn: "সব বাগ ঠিক হয় না। New বাগ যেতে পারে Rejected-এ: টিম ঠিক করে এটা ত্রুটি নয়। Open বাগ যেতে পারে Deferred-এ: এটা পরের রিলিজের জন্য অপেক্ষা করে।",
      },
      changed: [{ kind: "add", text: { en: "Rejected and Deferred", bn: "Rejected আর Deferred" } }],
    },
  ],
  learn: [
    { text: { en: "The states of the bug life cycle", bn: "বাগ লাইফ সাইকেলের অবস্থাগুলো" }, step: 3 },
    { text: { en: "Why Fixed is not Closed", bn: "Fixed কেন Closed নয়" }, step: 4 },
    { text: { en: "What Reopen does", bn: "Reopen কী করে" }, step: 5 },
    { text: { en: "How a bug leaves early", bn: "একটা বাগ কীভাবে আগে বেরিয়ে যায়" }, step: 6 },
  ],
  recap: {
    en: "A bug is Closed only when the retest passes. A failed retest sends it to Reopen and back to Fixed. A bug can also leave as Rejected or Deferred. The counts are example numbers.",
    bn: "রিটেস্ট পাস করলেই বাগ Closed হয়। ব্যর্থ রিটেস্ট তাকে Reopen-এ পাঠায়, তারপর আবার Fixed-এ। বাগ Rejected বা Deferred হয়েও বেরোতে পারে। সংখ্যাগুলো নমুনা (example) সংখ্যা।",
  },
};

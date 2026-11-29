import type { VisualDef } from "./defs.ts";

/** The text of the "Design, execute, fix, retest" visual. */
export const DEF: VisualDef = {
  id: "case-test-retest",
  title: { en: "Design, execute, fix, retest", bn: "ডিজাইন, চালানো, ঠিক করা, রিটেস্ট" },
  promise: {
    en: "Watch 24 results split into 17 pass, 5 failed and 2 not executed, then see PR #9 fix four, with no retest report.",
    bn: "24টি ফলাফল ভাগ হয়ে 17 পাস, 5 ব্যর্থ আর 2 চালানো হয়নি হতে দেখুন, তারপর দেখুন PR #9 চারটি ঠিক করে, কিন্তু রিটেস্ট রিপোর্ট নেই।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "PR #8 arrives", bn: "PR #8 আসে" },
      body: {
        en: "PR #8 is the fix for issues #1 to #7 in a practice money-transfer app. The test work starts from this PR. Nothing has been tested yet.",
        bn: "PR #8 একটা প্র্যাকটিস টাকা-পাঠানোর অ্যাপের ইস্যু #1 থেকে #7-এর ফিক্স। টেস্টের কাজ এই PR থেকে শুরু হয়। এখনো কিছুই টেস্ট হয়নি।",
      },
      changed: [{ kind: "add", text: { en: "PR #8: fixes issues #1–#7", bn: "PR #8: ইস্যু #1–#7 ঠিক করে" } }],
    },
    {
      title: { en: "Six charters, none run", bn: "ছয় চার্টার, চলেনি" },
      body: {
        en: "The test-charter skill writes 6 charters, 6.5 h of sessions in total. The charter file says none of these sessions has been run yet. The workspace has no session report.",
        bn: "test-charter স্কিল 6টি চার্টার লেখে, মোট 6.5 h সেশন। চার্টার ফাইল বলে, এই সেশনগুলোর একটাও এখনো চলেনি। ওয়ার্কস্পেসে কোনো সেশন রিপোর্ট নেই।",
      },
      changed: [
        { kind: "add", text: { en: "6 charters, 6.5 h", bn: "6টি চার্টার, 6.5 h" } },
        { kind: "add", text: { en: "Charters run: 0 of 6", bn: "চলেছে: 6টির মধ্যে 0" } },
      ],
    },
    {
      title: { en: "Cases traced to AC", bn: "কেস থেকে AC-তে ট্রেস" },
      body: {
        en: "The issues had no acceptance criteria, so the test file first lists 41 AC. Then come a Basic Test and 23 cases, traced to those AC. That makes 24 results to fill.",
        bn: "ইস্যুগুলোতে কোনো acceptance criteria ছিল না, তাই টেস্ট ফাইল আগে 41টি AC লেখে। তারপর একটা Basic Test আর 23টি কেস, AC-র সাথে ট্রেস করা। অর্থাৎ ভরার মতো 24টি ফলাফল।",
      },
      changed: [
        { kind: "add", text: { en: "41 AC, 23 cases + Basic Test", bn: "41 AC, 23 কেস + Basic Test" } },
        { kind: "add", text: { en: "24 empty result cells", bn: "24টি ফাঁকা ফলাফল ঘর" } },
      ],
    },
    {
      title: { en: "Review blocks the gate", bn: "রিভিউ গেট আটকায়" },
      body: {
        en: "A second, adversarial agent reviews the cases before the run. The first pass ends with the gate BLOCKED. The review fixes some cases and records 5 bug candidates, BC-1 to BC-5, all Open.",
        bn: "রানের আগে দ্বিতীয় একটা adversarial এজেন্ট কেসগুলো রিভিউ করে। প্রথম পাস শেষ হয় গেট BLOCKED দিয়ে। রিভিউ কিছু কেস ঠিক করে আর 5টি বাগ প্রার্থী, BC-1 থেকে BC-5, সব Open লেখে।",
      },
      changed: [
        { kind: "change", text: { en: "Gate: BLOCKED", bn: "গেট: BLOCKED" } },
        { kind: "add", text: { en: "Bug candidates BC-1..BC-5", bn: "বাগ প্রার্থী BC-1..BC-5" } },
      ],
    },
    {
      title: { en: "Executor runs the cases", bn: "এক্সিকিউটর কেস চালায়" },
      body: {
        en: "The test-executor-agent runs the cases with agent-browser and curl. The report PR-8.test-report.md has 24 results: 17 pass, 5 failed, 2 not executed (TC-004 and TC-015).",
        bn: "test-executor-agent agent-browser আর curl দিয়ে কেসগুলো চালায়। রিপোর্ট PR-8.test-report.md-তে 24টি ফলাফল: 17 পাস, 5 ব্যর্থ, 2 চালানো হয়নি (TC-004 ও TC-015)।",
      },
      changed: [
        { kind: "add", text: { en: "17 pass, 5 failed, 2 not run", bn: "17 পাস, 5 ব্যর্থ, 2 চলেনি" } },
        { kind: "add", text: { en: "Report PR-8.test-report.md", bn: "রিপোর্ট PR-8.test-report.md" } },
      ],
    },
    {
      title: { en: "PR #9 fixes failures", bn: "PR #9 ব্যর্থতা ঠিক করে" },
      body: {
        en: "PR #9 fixes TC-005, TC-006, TC-007 and TC-008. That is 4 of the 5 failures. The slider is an example: move it to try other counts. The page's fact is 4.",
        bn: "PR #9 ঠিক করে TC-005, TC-006, TC-007 ও TC-008। অর্থাৎ 5টি ব্যর্থতার 4টি। স্লাইডারটা উদাহরণ: অন্য সংখ্যা দেখতে সরান। পেজের তথ্য হলো 4।",
      },
      changed: [
        { kind: "add", text: { en: "PR #9: TC-005..008 fixed", bn: "PR #9: TC-005..008 ঠিক" } },
        { kind: "change", text: { en: "Four red cells turn green", bn: "চারটি লাল ঘর সবুজ হয়" } },
      ],
    },
    {
      title: { en: "TC-014 waits", bn: "TC-014 অপেক্ষায়" },
      body: {
        en: "TC-014 has no fix. The README lists it as a business decision: the message wording, and whether an unquoted 1e1 must be rejected. So one failure stays open.",
        bn: "TC-014-এর কোনো ফিক্স নেই। README এটিকে বিজনেস সিদ্ধান্ত হিসেবে রাখে: মেসেজের ভাষা, আর unquoted 1e1 reject করতে হবে কি না। তাই একটা ব্যর্থতা খোলা থাকে।",
      },
      changed: [{ kind: "change", text: { en: "TC-014: business decision", bn: "TC-014: বিজনেস সিদ্ধান্ত" } }],
    },
    {
      title: { en: "Retest not recorded", bn: "রিটেস্ট রেকর্ড নেই" },
      body: {
        en: "The workspace has one run report, for PR #8, and no stored report of a rerun of TC-005 to TC-008. Without it, fixed is a claim, not a test result.",
        bn: "ওয়ার্কস্পেসে PR #8-এর একটাই রান রিপোর্ট আছে, আর TC-005 থেকে TC-008 আবার চালানোর কোনো রিপোর্ট নেই। সেটা ছাড়া ঠিক হয়েছে শুধু একটা দাবি, টেস্ট ফলাফল নয়।",
      },
      changed: [
        { kind: "add", text: { en: "Retest reports: 0", bn: "রিটেস্ট রিপোর্ট: 0" } },
        { kind: "change", text: { en: "Fixes stay unproven", bn: "ঠিক হওয়া প্রমাণহীন" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Charters are written, not run", bn: "চার্টার লেখা হয়, চালানো হয়নি" }, step: 1 },
    { text: { en: "Cases trace back to the AC", bn: "কেস AC-তে ফিরে ট্রেস হয়" }, step: 2 },
    { text: { en: "A review can block the gate", bn: "রিভিউ গেট আটকাতে পারে" }, step: 3 },
    { text: { en: "Count fixes against failures: 4 of 5", bn: "ব্যর্থতার সাথে ফিক্স গুনুন: 5-এর 4" }, step: 5 },
    { text: { en: "Without a retest report, fixed is a claim", bn: "রিটেস্ট রিপোর্ট ছাড়া ঠিক হওয়া একটা দাবি" }, step: 7 },
  ],
  recap: {
    en: "24 results gave 17 pass, 5 failed, 2 not executed. PR #9 fixed 4 of the 5 failures, and TC-014 waits for a decision. No retest report exists, so the fixes are unproven.",
    bn: "24টি ফলাফলে 17 পাস, 5 ব্যর্থ, 2 চালানো হয়নি। PR #9 5টি ব্যর্থতার 4টি ঠিক করেছে, আর TC-014 সিদ্ধান্তের অপেক্ষায়। রিটেস্ট রিপোর্ট নেই, তাই ঠিক হওয়া প্রমাণহীন।",
  },
};

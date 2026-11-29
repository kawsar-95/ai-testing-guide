import type { VisualDef } from "./defs.ts";

/** The text of the "Seven issues to a reviewed PR" visual. Every number is on the page. */
export const DEF: VisualDef = {
  id: "case-pr-review",
  title: { en: "Seven issues to a reviewed PR", bn: "সাতটা issue থেকে রিভিউ-করা PR" },
  promise: {
    en: "Follow 7 bug issues through criteria, PR #8, a fresh reviewer and a blast-radius list. Then try the reviewer's tools.",
    bn: "7টা bug issue অনুসরণ করুন: ক্রাইটেরিয়া, PR #8, নতুন রিভিউয়ার আর blast-radius তালিকা। তারপর রিভিউয়ারের টুল বদলে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Seven issues, no criteria", bn: "সাতটা issue, ক্রাইটেরিয়া নেই" },
      body: {
        en: "The bug hunt ended with GitHub issues #1 to #7. They have no acceptance criteria, and the fix still has to be tested.",
        bn: "bug hunt শেষ হয়েছিল GitHub issue #1 থেকে #7 দিয়ে। এগুলোতে কোনো acceptance criteria নেই, অথচ fix-টা টেস্ট করতেই হবে।",
      },
      changed: [{ kind: "add", text: { en: "Issues #1 to #7", bn: "issue #1 থেকে #7" } }],
    },
    {
      title: { en: "Criteria written", bn: "ক্রাইটেরিয়া লেখা হলো" },
      body: {
        en: "The analyze-requirement skill writes one requirement note for each issue. The 7 notes hold 41 acceptance criteria: 5, 7, 8, 5, 6, 4 and 6.",
        bn: "analyze-requirement skill প্রতিটা issue-র জন্য একটা requirement note লেখে। 7টা note-এ মোট 41টা acceptance criteria: 5, 7, 8, 5, 6, 4 আর 6।",
      },
      changed: [{ kind: "add", text: { en: "7 notes, 41 criteria", bn: "7টা note, 41টা ক্রাইটেরিয়া" } }],
    },
    {
      title: { en: "Gaps found", bn: "ফাঁক খুঁজে পাওয়া" },
      body: {
        en: "The Gaps section lists conflicts and silences in the BRD. In the SM-H02 note, the BRD checks the limits first, but PR #8 checks the balance first.",
        bn: "Gaps অংশে BRD-র পরস্পরবিরোধী কথা আর নীরবতা থাকে। SM-H02 note-এ BRD আগে limit দেখতে বলে, কিন্তু PR #8 আগে balance দেখে।",
      },
      changed: [{ kind: "add", text: { en: "Gap: the check order", bn: "ফাঁক: check-এর ক্রম" } }],
    },
    {
      title: { en: "The fix becomes PR #8", bn: "fix হয়ে গেল PR #8" },
      body: {
        en: "The fix on a branch becomes PR #8. It has one code commit and changes 3 files: 82 lines added, 22 removed.",
        bn: "একটা branch-এর fix হয়ে যায় PR #8। এতে একটা code commit আছে, 3টা file বদলায়: 82 লাইন যোগ, 22 লাইন বাদ।",
      },
      changed: [{ kind: "add", text: { en: "PR #8, 3 files", bn: "PR #8, 3টা file" } }],
    },
    {
      title: { en: "A fresh reviewer reads", bn: "নতুন রিভিউয়ার পড়ে" },
      body: {
        en: "The pr-review skill sends a separate subagent with a fresh context, not the session history. Use the switch: a prompt says read-only, a tools list enforces it.",
        bn: "pr-review skill একটা আলাদা subagent পাঠায়, নতুন context দিয়ে, session history ছাড়া। সুইচ দেখুন: prompt বলে read-only, tools list তা বাধ্য করে।",
      },
      changed: [
        { kind: "add", text: { en: "Fresh reviewer subagent", bn: "নতুন রিভিউয়ার subagent" } },
        { kind: "add", text: { en: "Tools: all or a list of 4", bn: "টুল: সব, বা 4টার তালিকা" } },
      ],
    },
    {
      title: { en: "Seven reports out", bn: "সাতটা রিপোর্ট বেরোল" },
      body: {
        en: "The review writes one report for each issue: 7 reports, 0 Critical findings and 2 Important. Each Critical and Important finding is checked again before it goes in.",
        bn: "রিভিউ প্রতিটা issue-র জন্য একটা রিপোর্ট লেখে: 7টা রিপোর্ট, 0টা Critical আর 2টা Important finding। report-এ যাওয়ার আগে প্রতিটা আবার যাচাই হয়।",
      },
      changed: [{ kind: "add", text: { en: "7 reports, 2 Important", bn: "7টা রিপোর্ট, 2টা Important" } }],
    },
    {
      title: { en: "Blast radius traced", bn: "blast radius খোঁজা হলো" },
      body: {
        en: "The read-only blast-radius skill traces what the change can affect. checkCustomerLimits has 3 callers, which reach 3 endpoints and 5 pages.",
        bn: "read-only blast-radius skill দেখে change কী কী প্রভাবিত করতে পারে। checkCustomerLimits-এর 3টা caller, যা 3টা endpoint আর 5টা page-এ পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "3 endpoints, 5 pages", bn: "3টা endpoint, 5টা page" } }],
    },
    {
      title: { en: "Predictions come true", bn: "পূর্বাভাস মিলে গেল" },
      body: {
        en: "The report predicted three problems from the code. The test run of PR #8 failed on all three: TC-005, TC-006 and TC-007. PR #9 fixed them.",
        bn: "রিপোর্ট code দেখে তিনটা সমস্যার পূর্বাভাস দিয়েছিল। PR #8-এর টেস্ট রানে তিনটাই ফেল করে: TC-005, TC-006 আর TC-007। PR #9 সেগুলো ঠিক করে।",
      },
      changed: [{ kind: "change", text: { en: "3 of 3 predictions failed", bn: "3টার 3টাই ফেল করল" } }],
    },
  ],
  learn: [
    { text: { en: "Why write criteria before a review", bn: "রিভিউয়ের আগে ক্রাইটেরিয়া কেন লিখবেন" }, step: 1 },
    { text: { en: "Why gaps become test cases", bn: "ফাঁক কেন টেস্ট কেস হয়ে যায়" }, step: 2 },
    { text: { en: "Why the reviewer starts fresh", bn: "রিভিউয়ার কেন নতুন করে শুরু করে" }, step: 4 },
    { text: { en: "A tools list enforces read-only", bn: "tools list read-only বাধ্য করে" }, step: 4 },
    { text: { en: "What a blast radius predicts", bn: "blast radius কী পূর্বাভাস দেয়" }, step: 7 },
  ],
  recap: {
    en: "The 41 criteria gave the reviewer something to check against. A fresh reviewer and a blast-radius report predicted the failures that the test run found.",
    bn: "41টা ক্রাইটেরিয়া রিভিউয়ারকে মিলিয়ে দেখার কিছু দিল। নতুন রিভিউয়ার আর blast-radius রিপোর্ট সেই ব্যর্থতাগুলো আগেই বলে দিল, যা টেস্ট রানে ধরা পড়ল।",
  },
};

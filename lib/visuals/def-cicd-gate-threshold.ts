import type { VisualDef } from "./defs.ts";

/** The text of the CI/CD gate visual. The 20 cases and the costs are example numbers. */
export const DEF: VisualDef = {
  id: "cicd-gate-threshold",
  title: { en: "The gate, threshold and flaky case", bn: "গেট, থ্রেশহোল্ড আর flaky কেস" },
  promise: {
    en: "Move the threshold and see which PRs pass, and see a flaky case get isolated.",
    bn: "থ্রেশহোল্ড সরান আর দেখুন কোন PR পাস করে, তারপর দেখুন একটা flaky কেস আলাদা হয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A PR touches prompts", bn: "PR প্রম্পট বদলায়" },
      body: {
        en: "A pull request changes a prompt file. The eval suite runs on every PR, but only when the right files change. Example numbers: 20 cases.",
        bn: "একটা pull request প্রম্পট ফাইল বদলায়। eval suite প্রতিটা PR-এ চলে, কিন্তু শুধু ঠিক ফাইল বদলালে। উদাহরণের সংখ্যা: ২০টি কেস।",
      },
      changed: [{ kind: "add", text: { en: "PR changing prompts/**", bn: "prompts/** বদলানো PR" } }],
    },
    {
      title: { en: "Paths filter lets it in", bn: "paths filter ঢুকতে দেয়" },
      body: {
        en: "The paths filter lists the files that trigger the workflow. This PR matches, so the eval job starts. Without the filter, every pull request would pay for the eval.",
        bn: "paths filter সেই ফাইলগুলোর তালিকা দেয় যা workflow চালায়। এই PR মেলে, তাই eval job শুরু হয়। ফিল্টার না থাকলে প্রতিটা pull request-এর জন্য eval-এর খরচ হতো।",
      },
      changed: [{ kind: "add", text: { en: "Paths filter: match", bn: "paths filter: মিলেছে" } }, { kind: "add", text: { en: "Eval gate starts", bn: "eval গেট শুরু" } }],
    },
    {
      title: { en: "Run the cases", bn: "কেসগুলো চালান" },
      body: {
        en: "The eval runs 20 cases (example numbers). 19 stable cases pass. Case 20 is flaky and fails this time. Pass rate = passed / total = 19 / 20.",
        bn: "eval ২০টি কেস চালায় (উদাহরণের সংখ্যা)। ১৯টি স্থায়ী কেস পাস করে। কেস 20 flaky, এবার ব্যর্থ। পাস হার = পাস / মোট = 19 / 20।",
      },
      changed: [{ kind: "add", text: { en: "19 pass, case 20 fails", bn: "১৯টি পাস, কেস 20 ব্যর্থ" } }, { kind: "add", text: { en: "Pass rate 95%", bn: "পাস হার 95%" } }],
    },
    {
      title: { en: "Cost gate checks", bn: "cost gate দেখে" },
      body: {
        en: "The cost assertion fails a case whose cost is over the limit. The limit is 0.01. Example numbers: this run costs 0.006 a case, so the cost gate passes.",
        bn: "cost assertion সীমার বেশি খরচের কেস ব্যর্থ করে। সীমা 0.01। উদাহরণের সংখ্যা: এই রানে প্রতি কেসে 0.006, তাই cost gate পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Cost 0.006 vs limit 0.01", bn: "খরচ 0.006, সীমা 0.01" } }],
    },
    {
      title: { en: "Pass rate vs threshold", bn: "পাস হার বনাম threshold" },
      body: {
        en: "The threshold is the bar the pass rate must reach. Pick it from the quality bar, not from the current score. Drag the slider and watch the gate.",
        bn: "threshold হলো যে মানে পাস হার পৌঁছাতে হবে। এটা quality bar থেকে বাছুন, বর্তমান স্কোর থেকে নয়। স্লাইডার টানুন আর গেট দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Threshold line on the bar", bn: "বারে threshold রেখা" } }, { kind: "add", text: { en: "Slider: 70% to 100%", bn: "স্লাইডার: 70% থেকে 100%" } }],
    },
    {
      title: { en: "The gate decides", bn: "গেট সিদ্ধান্ত নেয়" },
      body: {
        en: "A pass rate below the threshold exits with code 100. That fails the job and blocks the merge, and the PR comment names the failing case. At or above it, the merge opens.",
        bn: "পাস হার threshold-এর নিচে হলে exit code 100। তাতে job ব্যর্থ হয়, merge আটকায়, আর PR comment ব্যর্থ কেসের নাম বলে। সমান বা বেশি হলে merge খোলে।",
      },
      changed: [{ kind: "change", text: { en: "Exit 100: merge blocked", bn: "exit 100: merge আটকানো" } }, { kind: "add", text: { en: "PR comment names the case", bn: "PR comment কেসের নাম বলে" } }],
    },
    {
      title: { en: "Flaky case to schedule", bn: "flaky কেস শিডিউলে" },
      body: {
        en: "Case 20 fails at random, so it moves to its own suite that runs on a schedule. It is still measured, but it no longer blocks the merge. The gate sees 19 / 19.",
        bn: "কেস 20 এলোমেলো ব্যর্থ হয়, তাই সেটা নিজের suite-এ যায় যা নির্ধারিত সময়ে চলে। সেটা এখনও মাপা হয়, কিন্তু আর merge আটকায় না। গেট দেখে 19 / 19।",
      },
      changed: [{ kind: "change", text: { en: "Gate: 19 / 19 = 100%", bn: "গেট: 19 / 19 = 100%" } }, { kind: "add", text: { en: "Case 20 on the schedule", bn: "কেস 20 শিডিউলে" } }],
    },
  ],
  recap: {
    en: "The gate blocks when the pass rate is below the threshold, so the threshold comes from the quality bar. A flaky case moves to a scheduled suite so nothing random blocks a merge. The 20 cases and the costs are example numbers.",
    bn: "পাস হার threshold-এর নিচে গেলে গেট আটকায়, তাই threshold আসে quality bar থেকে। flaky কেস শিডিউল করা suite-এ যায়, যাতে এলোমেলো কিছু merge না আটকায়। ২০টি কেস আর খরচ উদাহরণের সংখ্যা।",
  },
  learn: [
    { text: { en: "How a paths filter saves cost", bn: "paths filter কীভাবে খরচ বাঁচায়" }, step: 1 },
    { text: { en: "Pass rate = passed / total", bn: "পাস হার = পাস / মোট" }, step: 2 },
    { text: { en: "A pass rate below the threshold blocks the merge", bn: "threshold-এর নিচের পাস হার merge আটকায়" }, step: 5 },
    { text: { en: "Why a flaky case runs on a schedule", bn: "flaky কেস কেন শিডিউলে চলে" }, step: 6 },
  ],
};

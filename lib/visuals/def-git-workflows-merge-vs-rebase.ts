import type { VisualDef } from "./defs.ts";

/** The text of the "merge or rebase" visual. */
export const DEF: VisualDef = {
  id: "git-workflows-merge-vs-rebase",
  title: { en: "Merge or rebase the same work", bn: "একই কাজ merge বা rebase করুন" },
  promise: {
    en: "Replay the same two commits both ways and compare the history.",
    bn: "একই দুটো commit দুইভাবে আবার চালান আর history তুলনা করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Branches diverge", bn: "branch আলাদা হলো" },
      body: {
        en: "Main has the commits A, B and C. The feature branch has D and E. The same history is drawn twice: the top one gets a merge, the bottom one gets a rebase.",
        bn: "main-এ আছে A, B আর C commit। feature branch-এ আছে D আর E। একই history দুবার আঁকা: ওপরেরটায় merge হবে, নিচেরটায় rebase।",
      },
      changed: [{ kind: "add", text: { en: "main: A, B, C. feature: D, E", bn: "main: A, B, C। feature-এ D, E" } }],
    },
    {
      title: { en: "Merge adds one commit", bn: "merge একটা commit যোগ করে" },
      body: {
        en: "A merge makes a three-way merge of the two latest snapshots and their common ancestor. It records a new snapshot and commit, M. D and E stay as they are.",
        bn: "merge দুই branch-এর সর্বশেষ snapshot আর common ancestor নিয়ে three-way merge করে। এটা নতুন snapshot আর commit M রেকর্ড করে। D আর E যেমন ছিল তেমনই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "M: a new merge commit", bn: "M: নতুন merge commit" } }, { kind: "change", text: { en: "Merge log: 6 commits", bn: "merge লগ: ৬টা commit" } }],
    },
    {
      title: { en: "Rebase copies commits", bn: "rebase commit কপি করে" },
      body: {
        en: "A rebase takes the changes committed on feature and replays them on top of main's tip C. The result is two new commits, D' and E'.",
        bn: "rebase feature-এ commit হওয়া change নিয়ে main-এর tip C-এর ওপর আবার চালায়। ফলে দুটো নতুন commit হয়: D' আর E'।",
      },
      changed: [{ kind: "add", text: { en: "D' and E': new commits", bn: "D' আর E': নতুন commit" } }, { kind: "change", text: { en: "Rebase log: 5 commits", bn: "rebase লগ: ৫টা commit" } }],
    },
    {
      title: { en: "Old commits abandoned", bn: "পুরোনো commit বাদ" },
      body: {
        en: "When you rebase, you abandon existing commits and create new ones that are similar but different. The old D and E are left behind.",
        bn: "rebase করলে আপনি পুরোনো commit বাদ দিয়ে একই রকম কিন্তু আলাদা নতুন commit বানান। পুরোনো D আর E পেছনে পড়ে থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Old D and E: abandoned", bn: "পুরোনো D আর E: বাদ" } }],
    },
    {
      title: { en: "Same files, tidier log", bn: "একই ফাইল, পরিষ্কার লগ" },
      body: {
        en: "There is no difference in the end product, but the rebased branch looks like one straight line. The merged history still shows a fork and a join.",
        bn: "শেষ ফলাফলে কোনো পার্থক্য নেই, কিন্তু rebase করা branch দেখতে একটাই সরলরেখা। merge-এর history-তে ফর্ক আর জোড়া এখনও দেখা যায়।",
      },
      changed: [{ kind: "add", text: { en: "Rebase: one straight line", bn: "rebase: একটাই সরলরেখা" } }, { kind: "add", text: { en: "Merge: fork and join", bn: "merge: ফর্ক আর জোড়া" } }],
    },
    {
      title: { en: "Never rebase shared work", bn: "শেয়ার করা কাজ rebase নয়" },
      body: {
        en: "Do not rebase commits that people may have based work on. A teammate's commit F still sits on the old E, which you abandoned. Rebase local changes before you push.",
        bn: "যেসব commit-এর ওপর অন্যরা কাজ করে থাকতে পারেন, সেগুলো rebase করবেন না। সহকর্মীর commit F এখনও পুরোনো E-র ওপর, যেটা আপনি বাদ দিয়েছেন। push-এর আগে local change rebase করুন।",
      },
      changed: [{ kind: "add", text: { en: "Teammate's F is on old E", bn: "সহকর্মীর F পুরোনো E-র ওপর" } }],
    },
    {
      title: { en: "Bisect halves the range", bn: "bisect রেঞ্জ অর্ধেক করে" },
      body: {
        en: "git bisect is a binary search for the bad commit. Each test halves the range. Drag the slider (example numbers, 2 to 64): 8 commits need 3 tests, 64 need 6.",
        bn: "git bisect হলো bad commit খোঁজার binary search। প্রতিটা test রেঞ্জ অর্ধেক করে। স্লাইডার টানুন (নমুনা সংখ্যা, 2 থেকে 64): 8টা commit-এ 3 test, 64টায় 6।",
      },
      changed: [{ kind: "add", text: { en: "Each test halves the range", bn: "প্রতিটা test রেঞ্জ অর্ধেক করে" } }, { kind: "change", text: { en: "Tests = ceil(log2 n)", bn: "test = ceil(log2 n) সংখ্যা" } }],
    },
    {
      title: { en: "Test rebased commits again", bn: "rebase করা commit আবার test" },
      body: {
        en: "After a rebase, the branch is made of new commits. Run its tests again, because the earlier results belong to the old commits.",
        bn: "rebase-এর পরে branch নতুন commit দিয়ে তৈরি। এর test আবার চালান, কারণ আগের ফলাফল পুরোনো commit-এর।",
      },
      changed: [{ kind: "change", text: { en: "New commits: run tests again", bn: "নতুন commit: test আবার চালান" } }],
    },
  ],
  learn: [
    { text: { en: "A merge adds one new commit", bn: "merge একটা নতুন commit যোগ করে" }, step: 1 },
    { text: { en: "A rebase replays commits as new ones", bn: "rebase commit-কে নতুন করে চালায়" }, step: 2 },
    { text: { en: "Why a rebased log is a straight line", bn: "rebase করা লগ কেন সরলরেখা" }, step: 4 },
    { text: { en: "Why not to rebase shared commits", bn: "শেয়ার করা commit কেন rebase নয়" }, step: 5 },
    { text: { en: "How bisect finds a commit in few tests", bn: "bisect কীভাবে কম test-এ commit খোঁজে" }, step: 6 },
  ],
  recap: {
    en: "A merge adds one commit (6 in the log). A rebase makes new copies and abandons the old ones (5, in a straight line). Never rebase shared commits. Bisect needs ceil(log2 n) tests.",
    bn: "merge একটা commit যোগ করে (লগে 6টা)। rebase নতুন কপি বানায় আর পুরোনোগুলো বাদ দেয় (5টা, সরলরেখায়)। শেয়ার করা commit কখনো rebase করবেন না। bisect-এ ceil(log2 n) সংখ্যক test লাগে।",
  },
};

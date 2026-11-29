import type { VisualDef } from "./defs.ts";

/** The text of the required-check visual. The 2 min, 20 cases and 1 failing case are example numbers. */
export const DEF: VisualDef = {
  id: "capstone-ci-required-check",
  title: { en: "A required check blocks the merge", bn: "required check মার্জ আটকায়" },
  promise: {
    en: "Flip the required-check switch and see a failing run either block the merge or slip through.",
    bn: "required-check সুইচ বদলান আর দেখুন একটা ব্যর্থ রান মার্জ আটকায় নাকি পার হয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Open a pull request", bn: "pull request খুলুন" },
      body: {
        en: "You push a change and open a pull request. GitHub Actions runs a defined job on this repository event. Nobody has to remember to start the tests.",
        bn: "আপনি একটা পরিবর্তন পুশ করে pull request খোলেন। GitHub Actions এই ইভেন্টে একটা নির্ধারিত job চালায়। টেস্ট চালু করার কথা কাউকে মনে রাখতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Pull request opened", bn: "pull request খোলা হলো" } }],
    },
    {
      title: { en: "Fast suite runs", bn: "দ্রুত suite চলে" },
      body: {
        en: "The fast gate runs on every pull request: the Promptfoo eval and the DeepEval hallucination suite. It is fast enough not to hold anyone up. Here it takes 2 min (example numbers).",
        bn: "দ্রুত gate প্রতিটা pull request-এ চলে: Promptfoo eval আর DeepEval hallucination suite। এটা এত দ্রুত যে কাউকে আটকায় না। এখানে 2 min লাগে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Fast suite, 2 min (example)", bn: "দ্রুত suite, 2 min (নমুনা)" } }],
    },
    {
      title: { en: "Exit code 100", bn: "এক্সিট কোড 100" },
      body: {
        en: "npx promptfoo eval returns exit code 100 when at least one test case fails. In this example 1 of 20 cases fails, so the job is red (example numbers).",
        bn: "অন্তত একটা test case ব্যর্থ হলে npx promptfoo eval এক্সিট কোড 100 ফেরত দেয়। এই নমুনায় 20টির 1টি ব্যর্থ, তাই job লাল (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Exit code 100, job red", bn: "এক্সিট কোড 100, job লাল" } }],
    },
    {
      title: { en: "The merge gate", bn: "মার্জ gate" },
      body: {
        en: "Now flip the switch. GitHub blocks a merge only on required status checks. If the fast suite is required, the red run blocks. If it is not, the merge slips through.",
        bn: "এবার সুইচ বদলান। GitHub শুধু required status check-এ মার্জ আটকায়। দ্রুত suite required হলে লাল রান আটকায়। না হলে মার্জ পার হয়ে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Gate: blocked or open", bn: "gate: বন্ধ বা খোলা" } }, { kind: "change", text: { en: "Same red run, two outcomes", bn: "একই লাল রান, দুই ফল" } }],
    },
    {
      title: { en: "PR comment shows numbers", bn: "PR comment-এ সংখ্যা" },
      body: {
        en: "The PR comment is the smallest quality dashboard. It shows the numbers where a person decides on the merge, so the reviewer does not dig through logs.",
        bn: "PR comment হলো সবচেয়ে ছোট quality dashboard। যেখানে মানুষ মার্জ ঠিক করে সেখানেই সংখ্যা দেখায়, তাই reviewer-কে log ঘাঁটতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "PR comment: 1 of 20 failed", bn: "PR comment: 20-এর 1টি ব্যর্থ" } }],
    },
    {
      title: { en: "Nightly suite apart", bn: "নাইটলি suite আলাদা" },
      body: {
        en: "The red team, the Giskard scan and the full Playwright suite run on a schedule. They are visible but not blocking. On every PR they would add about 10 min of waiting.",
        bn: "red team, Giskard scan আর পূর্ণ Playwright suite schedule-এ চলে। এগুলো দেখা যায় কিন্তু মার্জ আটকায় না। প্রতিটা PR-এ চালালে প্রায় 10 min অপেক্ষা বাড়ত।",
      },
      changed: [{ kind: "add", text: { en: "Nightly suite, off the PR path", bn: "নাইটলি suite, PR পথের বাইরে" } }],
    },
    {
      title: { en: "Check branch protection", bn: "branch protection দেখুন" },
      body: {
        en: "A workflow that runs but is not required can still be merged past. As a tester, confirm the fast suite is marked required in branch protection, not just present in the workflow file.",
        bn: "যে workflow চলে কিন্তু required নয়, তা পার হয়েও মার্জ করা যায়। টেস্টার হিসেবে নিশ্চিত করুন দ্রুত suite branch protection-এ required, শুধু workflow ফাইলে থাকা যথেষ্ট নয়।",
      },
      changed: [{ kind: "add", text: { en: "Required in branch protection", bn: "branch protection-এ required" } }],
    },
  ],
  learn: [
    { text: { en: "What exit code 100 means", bn: "এক্সিট কোড 100 কী বোঝায়" }, step: 2 },
    { text: { en: "Only a required check blocks a merge", bn: "শুধু required check মার্জ আটকায়" }, step: 3 },
    { text: { en: "Why the PR comment helps the reviewer", bn: "PR comment কেন reviewer-কে সাহায্য করে" }, step: 4 },
    { text: { en: "Why slow suites run on a schedule", bn: "ধীর suite কেন schedule-এ চলে" }, step: 5 },
    { text: { en: "What to check in branch protection", bn: "branch protection-এ কী দেখবেন" }, step: 6 },
  ],
  recap: {
    en: "The same red run (exit code 100) blocks the merge only when the fast suite is a required check. The slow suites run on a schedule. The times and case counts are example numbers.",
    bn: "একই লাল রান (এক্সিট কোড 100) তখনই মার্জ আটকায় যখন দ্রুত suite একটা required check। ধীর suite schedule-এ চলে। সময় ও case সংখ্যা নমুনা।",
  },
};

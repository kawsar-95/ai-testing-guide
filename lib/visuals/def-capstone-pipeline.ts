import type { VisualDef } from "./defs.ts";

/** The text of the capstone-pipeline visual. The 50 of 1000 calls, 6 low scores and the cost 23 vs 10 are example numbers. */
export const DEF: VisualDef = {
  id: "capstone-pipeline",
  title: { en: "Two gates: before merge and after deploy", bn: "দুটো গেট: মার্জের আগে আর ডেপ্লয়ের পরে" },
  promise: {
    en: "Send a change through the CI gate, then watch live traffic catch what the gate missed.",
    bn: "একটা পরিবর্তন CI গেটের ভেতর দিয়ে পাঠান, তারপর দেখুন লাইভ ট্রাফিক গেটের মিস করা জিনিস ধরে ফেলে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "PR opens, gate starts", bn: "PR খোলে, গেট শুরু" },
      body: {
        en: "The pre-merge half runs in CI and blocks the PR. It has two checks: a Promptfoo eval, where exit code 100 fails, and pytest, where any non-zero exit fails.",
        bn: "pre-merge অংশ CI-তে চলে আর PR আটকে দেয়। এতে দুটো চেক: Promptfoo eval, যেখানে exit code 100 মানে ব্যর্থ, আর pytest, যেখানে যেকোনো non-zero exit ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "Pre-merge gate: 2 checks", bn: "pre-merge গেট: ২টা চেক" } }],
    },
    {
      title: { en: "Promptfoo passes", bn: "Promptfoo পার হয়" },
      body: {
        en: "The Promptfoo eval runs on the fixed eval set. Here it exits with 0 (example), not 100, so the check passes.",
        bn: "Promptfoo eval স্থির eval সেটে চলে। এখানে সেটা 100 নয়, 0 দিয়ে শেষ হয় (উদাহরণ), তাই চেক পার হয়।",
      },
      changed: [{ kind: "change", text: { en: "Check 1 of 2 passes", bn: "২টার মধ্যে ১ম চেক পার" } }],
    },
    {
      title: { en: "pytest passes", bn: "pytest পার হয়" },
      body: {
        en: "The agent decision tests run with pytest. A non-zero exit would fail the job. Here the exit is 0 (example), so both checks pass and the gate is open.",
        bn: "এজেন্টের সিদ্ধান্তের টেস্ট pytest দিয়ে চলে। non-zero exit হলে জব ব্যর্থ হতো। এখানে exit 0 (উদাহরণ), তাই দুটো চেকই পার, গেট খোলা।",
      },
      changed: [{ kind: "change", text: { en: "Gate: pass", bn: "গেট: পার" } }],
    },
    {
      title: { en: "Merge and deploy", bn: "মার্জ ও ডেপ্লয়" },
      body: {
        en: "The change merges and goes live. The post-deploy half starts. It does not block anything by itself. It watches real traffic instead of the fixed eval set.",
        bn: "পরিবর্তন মার্জ হয়ে লাইভ হয়। post-deploy অংশ শুরু হয়। এটা নিজে কিছু আটকায় না। এটা স্থির eval সেটের বদলে আসল ট্রাফিক দেখে।",
      },
      changed: [{ kind: "add", text: { en: "Deployed app, live traffic", bn: "ডেপ্লয়ড অ্যাপ, লাইভ ট্রাফিক" } }],
    },
    {
      title: { en: "Every call traced", bn: "প্রতিটা কল ট্রেস" },
      body: {
        en: "Every call is traced through Langfuse. Here that is 1000 calls (example numbers). Each trace is a record the later steps can score, sum and compare.",
        bn: "প্রতিটা কল Langfuse দিয়ে ট্রেস হয়। এখানে সেটা 1000টা কল (উদাহরণ সংখ্যা)। প্রতিটা ট্রেস একটা রেকর্ড, যা পরের ধাপগুলো স্কোর, যোগ ও তুলনা করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Langfuse traces every call", bn: "Langfuse প্রতিটা কল ট্রেস করে" } }],
    },
    {
      title: { en: "Sample scored live", bn: "নমুনা লাইভ স্কোর" },
      body: {
        en: "Arize Phoenix scores a sample continuously: 50 of 1000 calls (example numbers). 6 score low, on a question nobody wrote a test for. The gate never saw it. Live scores show it first.",
        bn: "Arize Phoenix একটা নমুনা একটানা স্কোর করে: 1000টার মধ্যে 50টা কল (উদাহরণ সংখ্যা)। 6টা কম স্কোর পায়, এমন প্রশ্নে যার টেস্ট কেউ লেখেনি। গেট এটা দেখেনি। লাইভ স্কোর আগে দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Phoenix scores a sample", bn: "Phoenix নমুনা স্কোর করে" } }, { kind: "change", text: { en: "Gate missed it, scores caught it", bn: "গেট মিস করেছে, স্কোর ধরেছে" } }],
    },
    {
      title: { en: "Cost spike alert", bn: "খরচ বাড়ার অ্যালার্ট" },
      body: {
        en: "Cost is summed per session. The alert fires when today's cost is more than 2 times the 7-day average. Example: today 23 against an average of 10, and 23 is above 20.",
        bn: "খরচ প্রতি সেশনে যোগ হয়। আজকের খরচ ৭ দিনের গড়ের ২ গুণের বেশি হলে অ্যালার্ট বাজে। উদাহরণ: আজ 23, গড় 10, আর 23 হলো 20-এর বেশি।",
      },
      changed: [{ kind: "add", text: { en: "Alert: today > 2 × average", bn: "অ্যালার্ট: আজ > ২ × গড়" } }],
    },
    {
      title: { en: "A/B split", bn: "A/B স্প্লিট" },
      body: {
        en: "A share of live traffic goes to a candidate version. The page's code uses 5%. Use the slider: the share sets how many calls a bad candidate reaches. Start under 10%.",
        bn: "লাইভ ট্রাফিকের একটা অংশ একটা candidate ভার্সনে যায়। পেজের কোডে 5%। স্লাইডার টানুন: অংশটাই ঠিক করে খারাপ candidate কতগুলো কলে পৌঁছায়। 10%-এর নিচে শুরু করুন।",
      },
      changed: [{ kind: "add", text: { en: "A/B split, share slider", bn: "A/B স্প্লিট, অংশের স্লাইডার" } }, { kind: "change", text: { en: "Candidate calls = traffic × share", bn: "candidate কল = ট্রাফিক × অংশ" } }],
    },
  ],
  learn: [
    { text: { en: "What the pre-merge gate checks", bn: "pre-merge গেট কী কী চেক করে" }, step: 2 },
    { text: { en: "Why the gate misses untested questions", bn: "গেট কেন টেস্ট-না-করা প্রশ্ন মিস করে" }, step: 5 },
    { text: { en: "When the cost alert fires", bn: "খরচের অ্যালার্ট কখন বাজে" }, step: 6 },
    { text: { en: "How the A/B share sets the calls at risk", bn: "A/B অংশ কীভাবে ঝুঁকির কল ঠিক করে" }, step: 7 },
  ],
  recap: {
    en: "The gate only sees the fixed eval set, so a drop on an untested question passes it. Live traces, scores and a small A/B split catch it after deploy. The call counts and costs are example numbers.",
    bn: "গেট শুধু স্থির eval সেট দেখে, তাই টেস্ট-না-করা প্রশ্নে মান কমলে তা পার হয়ে যায়। লাইভ ট্রেস, স্কোর আর ছোট A/B স্প্লিট ডেপ্লয়ের পরে তা ধরে। কলের সংখ্যা আর খরচ উদাহরণ সংখ্যা।",
  },
};

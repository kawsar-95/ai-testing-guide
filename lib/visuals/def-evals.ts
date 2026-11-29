import type { VisualDef } from "./defs.ts";

/** The text of the evals visual. */
export const DEF: VisualDef = {
  id: "evals",
  title: { en: "An eval run, trial by trial", bn: "একটা eval রান, ট্রায়ালের পর ট্রায়াল" },
  promise: {
    en: "Run a golden set five times and see why pass^5 is stricter than pass@1.",
    bn: "একটা golden set পাঁচবার চালান আর দেখুন pass^5 কেন pass@1-এর চেয়ে কড়া।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Build the golden set", bn: "golden set বানান" },
      body: {
        en: "A tester collects 30 real failures, inside the 20-50 start range. Ten are traps: the test is right and the app has a real bug, so the answer is “do not change the test”.",
        bn: "টেস্টার ৩০টা বাস্তব failure সংগ্রহ করেন, যা শুরুর ২০-৫০-এর মধ্যে। দশটা ফাঁদ: টেস্ট ঠিক, অ্যাপে আসল bug, তাই ঠিক উত্তর “টেস্ট বদলাবেন না”।",
      },
      changed: [{ kind: "add", text: { en: "30 tasks, 10 of them traps", bn: "30টা টাস্ক, 10টা ফাঁদ" } }],
    },
    {
      title: { en: "Fresh checkout", bn: "নতুন checkout" },
      body: {
        en: "The harness starts each trial from a clean environment, like a test that resets its database. Nothing is left over from the last run.",
        bn: "harness প্রতিটা ট্রায়াল পরিষ্কার environment থেকে শুরু করে, যেমন ডেটাবেস রিসেট করা টেস্ট। আগের রানের কিছুই থাকে না।",
      },
      changed: [{ kind: "add", text: { en: "Harness resets the repo", bn: "harness রিপো রিসেট করে" } }],
    },
    {
      title: { en: "Agent tries a task", bn: "agent একটা টাস্ক করে" },
      body: {
        en: "The agent works on one task. That is one trial. The harness records the transcript (trace) of the run and the outcome.",
        bn: "agent একটা টাস্কে কাজ করে। এটা একটা ট্রায়াল। harness রানের transcript (trace) আর outcome রেকর্ড করে।",
      },
      changed: [{ kind: "add", text: { en: "Trace recorded", bn: "trace রেকর্ড হলো" } }],
    },
    {
      title: { en: "Graders score", bn: "grader স্কোর দেয়" },
      body: {
        en: "A code check runs the fixed test and the full suite. A model judge, with a written rubric, reads the trace and answers only “correct” or “incorrect”.",
        bn: "code check ঠিক করা টেস্ট আর পুরো suite চালায়। model judge লিখিত rubric মেনে trace পড়ে আর শুধু “correct” বা “incorrect” বলে।",
      },
      changed: [{ kind: "add", text: { en: "Code check plus judge", bn: "code check আর judge" } }],
    },
    {
      title: { en: "Repeat five times", bn: "পাঁচবার চালান" },
      body: {
        en: "Outputs vary between runs, so each task runs 5 times: 30 × 5 = 150 trials. You report a rate, not one result. The 5 is the page's example.",
        bn: "প্রতিবার output বদলায়, তাই প্রতিটা টাস্ক ৫ বার চলে: 30 × 5 = 150 ট্রায়াল। আপনি একটা ফল নয়, একটা হার জানান। ৫ সংখ্যাটা পাতার উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "150 trials in total", bn: "মোট 150 ট্রায়াল" } }],
    },
    {
      title: { en: "pass@1 and pass^5", bn: "pass@1 আর pass^5" },
      body: {
        en: "pass@k: at least one of k trials passes. pass^k: all k pass, so p^k. At 90 % per try, pass^5 is about 59 %. Example numbers: move the slider.",
        bn: "pass@k: k ট্রায়ালের অন্তত একটা পাস। pass^k: সবগুলো পাস, মানে p^k। প্রতি চেষ্টায় 90% হলে pass^5 প্রায় 59%। নমুনা সংখ্যা: স্লাইডার সরান।",
      },
      changed: [{ kind: "add", text: { en: "Bars: pass@1, pass@5, pass^5", bn: "বার: pass@1, pass@5, pass^5" } }, { kind: "change", text: { en: "pass^5 is far below pass@1", bn: "pass^5 অনেক নিচে" } }],
    },
    {
      title: { en: "Break it", bn: "ভেঙে দেখুন" },
      body: {
        en: "A model judge can vary and needs calibration. So each week a person grades a sample of traces to check that the judge agrees.",
        bn: "model judge-এর ফল বদলাতে পারে, তাই মানুষের সাথে মেলাতে হয়। প্রতি সপ্তাহে একজন মানুষ কিছু trace grade করে দেখেন judge একমত কি না।",
      },
      changed: [{ kind: "add", text: { en: "Person grades a sample", bn: "মানুষ নমুনা grade করে" } }],
    },
    {
      title: { en: "Green set becomes CI", bn: "সবুজ set হয় CI" },
      body: {
        en: "After a prompt change, the 30 tasks become the team's regression suite in CI. It should pass nearly 100 % and run continuously.",
        bn: "prompt বদলানোর পর ওই ৩০টা টাস্ক টিমের CI-তে regression suite হয়। এটা প্রায় ১০০% পাস করা উচিত আর নিয়মিত চলা উচিত।",
      },
      changed: [{ kind: "change", text: { en: "Tasks become a regression suite", bn: "টাস্ক হয় regression suite" } }],
    },
  ],
  learn: [
    { text: { en: "What a task, a trial and a grader are", bn: "টাস্ক, ট্রায়াল আর grader কী" }, step: 3 },
    { text: { en: "Why each trial starts clean", bn: "প্রতিটা ট্রায়াল কেন পরিষ্কার শুরু হয়" }, step: 1 },
    { text: { en: "Why one run proves little: repeat each task", bn: "একটা রানে কেন কম প্রমাণ হয়: টাস্ক বারবার চালান" }, step: 4 },
    { text: { en: "Why pass^5 is stricter than pass@1", bn: "pass^5 কেন pass@1-এর চেয়ে কড়া" }, step: 5 },
    { text: { en: "Why a person still checks the judge", bn: "judge-কে কেন মানুষ এখনো যাচাই করে" }, step: 6 },
  ],
  recap: {
    en: "One run proves little. Run each task several times and report a rate. pass^k asks for all k to pass, so it is far stricter than pass@1. The slider numbers are examples.",
    bn: "একটা রানে প্রমাণ কম। প্রতিটা টাস্ক কয়েকবার চালান আর একটা হার জানান। pass^k চায় k-এর সবগুলো পাস, তাই এটা pass@1-এর চেয়ে অনেক কড়া। স্লাইডারের সংখ্যা উদাহরণ।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the CI/CD visual. Job times (2, 6 and 1 min) are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "ci-cd",
  title: { en: "One push, parallel jobs, one verdict", bn: "একটা push, সমান্তরাল জব, একটা রায়" },
  promise: {
    en: "Push a commit and watch jobs fan out to runners, a matrix multiply them, and one failure block the pull request.",
    bn: "একটা commit push করুন আর দেখুন জবগুলো runner-এ ছড়ায়, matrix সেগুলো বাড়ায়, আর একটা ব্যর্থতা pull request আটকে দেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Push starts the workflow", bn: "push workflow চালু করে" },
      body: {
        en: "You push a commit. The push is the event. It starts the workflow, a YAML file in .github/workflows. The file name tests.yml is made up.",
        bn: "আপনি একটা commit push করেন। push হলো event। সে workflow চালু করে, যা .github/workflows ফোল্ডারের একটা YAML ফাইল। tests.yml নামটা বানানো।",
      },
      changed: [{ kind: "add", text: { en: "Event: push, workflow tests.yml", bn: "ঘটনা: push, workflow tests.yml" } }],
    },
    {
      title: { en: "Jobs get runners", bn: "জব পায় runner" },
      body: {
        en: "The workflow has two jobs, unit and e2e. Each job runs on its own runner, a server that runs one job at a time, on a fresh virtual machine.",
        bn: "workflow-এ দুটো জব, unit আর e2e। প্রতিটা জব নিজের runner-এ চলে। runner একটা সার্ভার, যে একসাথে একটাই জব চালায়, নতুন virtual machine-এ।",
      },
      changed: [{ kind: "add", text: { en: "Two runners, one job each", bn: "দুটো runner, প্রতিটায় একটা জব" } }],
    },
    {
      title: { en: "Jobs run in parallel", bn: "জব একসাথে চলে" },
      body: {
        en: "By default, jobs have no dependencies and run in parallel. The wall time is the longest job, not the sum. Example numbers: unit 2 min, e2e 6 min.",
        bn: "default-ভাবে জবগুলো একটা আরেকটার ওপর নির্ভর করে না, তাই একসাথে চলে। ঘড়ির সময় হলো সবচেয়ে লম্বা জব, যোগফল নয়। উদাহরণ সংখ্যা: unit 2 min, e2e 6 min।",
      },
      changed: [{ kind: "add", text: { en: "Wall time 6 min, not 8", bn: "ঘড়ির সময় 6 min, 8 নয়" } }],
    },
    {
      title: { en: "A job that needs", bn: "যে জব অপেক্ষা করে" },
      body: {
        en: "A job that needs another job waits for it. A report job needs unit and e2e, so it starts after them. Example number: report 1 min.",
        bn: "যে জব অন্য জবকে needs করে, সে সেটা শেষ হওয়া পর্যন্ত অপেক্ষা করে। report জব unit আর e2e-কে needs করে, তাই পরে শুরু হয়। উদাহরণ সংখ্যা: report 1 min।",
      },
      changed: [{ kind: "add", text: { en: "Job report waits: needs", bn: "জব report অপেক্ষা করে: needs" } }, { kind: "change", text: { en: "Wall time 7 min", bn: "ঘড়ির সময় 7 min" } }],
    },
    {
      title: { en: "The matrix multiplies", bn: "matrix জব বাড়ায়" },
      body: {
        en: "A matrix runs the same job with each combination of variables. Three operating systems times your versions. Drag the slider: the jobs grow, the wall time stays 7 min.",
        bn: "matrix একই জব প্রতিটা variable-এর মিশ্রণে চালায়। তিনটা operating system গুণ আপনার ভার্সন। স্লাইডার টানুন: জব বাড়ে, ঘড়ির সময় 7 min-ই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Matrix: OS × versions", bn: "matrix: OS × ভার্সন" } }, { kind: "change", text: { en: "One by one grows, wall stays", bn: "একটা একটা করে বাড়ে, ঘড়ি থাকে" } }],
    },
    {
      title: { en: "All green", bn: "সব সবুজ" },
      body: {
        en: "GitHub shows the result of each test in the pull request. When all CI tests pass, the change is ready to be reviewed or merged.",
        bn: "GitHub প্রতিটা test-এর ফল pull request-এ দেখায়। সব CI test পাস করলে change-টা review বা merge করার জন্য তৈরি।",
      },
      changed: [{ kind: "add", text: { en: "Every check passed", bn: "সব চেক পাস" } }, { kind: "change", text: { en: "Pull request: ready to merge", bn: "pull request: merge-এর জন্য তৈরি" } }],
    },
    {
      title: { en: "Break one test", bn: "একটা test ভাঙুন" },
      body: {
        en: "One unit job fails. With a required status check, the merge is blocked. The report job needs it, so it is skipped.",
        bn: "একটা unit জব ব্যর্থ হয়। required status check থাকলে merge আটকে যায়। report জব সেটাকে needs করে, তাই skip হয়।",
      },
      changed: [{ kind: "change", text: { en: "One job red, report skipped", bn: "একটা জব লাল, report skip" } }, { kind: "change", text: { en: "Pull request: merge blocked", bn: "pull request: merge আটকানো" } }],
    },
    {
      title: { en: "Fix and rerun", bn: "ঠিক করে আবার চালান" },
      body: {
        en: "You fix the test and push again. The workflow runs again, every job passes, the report job runs, and the merge is open.",
        bn: "আপনি test ঠিক করে আবার push করেন। workflow আবার চলে, সব জব পাস করে, report জব চলে, আর merge খুলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "All checks green again", bn: "সব চেক আবার সবুজ" } }],
    },
  ],
  learn: [
    { text: { en: "What a push, a workflow and a runner do", bn: "push, workflow আর runner কী করে" }, step: 1 },
    { text: { en: "Why jobs run in parallel and wall time is the longest job", bn: "জব কেন একসাথে চলে, আর ঘড়ির সময় কেন সবচেয়ে লম্বা জব" }, step: 2 },
    { text: { en: "How needs makes a job wait", bn: "needs কীভাবে জবকে অপেক্ষা করায়" }, step: 3 },
    { text: { en: "How a matrix multiplies jobs", bn: "matrix কীভাবে জব বাড়ায়" }, step: 4 },
    { text: { en: "How one red job blocks the merge", bn: "একটা লাল জব কীভাবে merge আটকায়" }, step: 6 },
  ],
  recap: {
    en: "Jobs run in parallel, so a bigger matrix barely moves the wall time. But one red job blocks the pull request. The job times are example numbers.",
    bn: "জবগুলো একসাথে চলে, তাই বড় matrix ঘড়ির সময় প্রায় বদলায় না। কিন্তু একটা লাল জব pull request আটকে দেয়। জবের সময়গুলো উদাহরণ সংখ্যা।",
  },
};

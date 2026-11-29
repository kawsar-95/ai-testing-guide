import type { VisualDef } from "./defs.ts";

/** The text of the "k6 in CI" visual. The measured p(95) of 420 ms is an example number, not from the page. */
export const DEF: VisualDef = {
  id: "k6-in-ci",
  title: { en: "A failed threshold fails the build", bn: "ব্যর্থ threshold বিল্ড ব্যর্থ করে" },
  promise: {
    en: "Push a pull request, run k6 in the pipeline, then move the limit and see exit code 0 turn green or 99 turn red.",
    bn: "একটা pull request পাঠান, pipeline-এ k6 চালান, তারপর সীমা সরান আর দেখুন exit code 0 সবুজ বা 99 লাল হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Pull request opens", bn: "Pull request খোলে" },
      body: {
        en: "A pull request starts the workflow. The on: pull_request line starts the smoke job. The build status is still pending.",
        bn: "একটা pull request workflow শুরু করে। on: pull_request লাইন smoke job চালু করে। বিল্ডের অবস্থা এখনো অপেক্ষায়।",
      },
      changed: [
        { kind: "add", text: { en: "Smoke job starts", bn: "smoke job শুরু হয়" } },
        { kind: "add", text: { en: "Build: pending", bn: "বিল্ড: অপেক্ষায়" } },
      ],
    },
    {
      title: { en: "Install k6", bn: "k6 ইনস্টল" },
      body: {
        en: "grafana/setup-k6-action installs k6. It uses the latest k6 unless you set k6-version. It only installs; it does not run a test.",
        bn: "grafana/setup-k6-action k6 ইনস্টল করে। k6-version না দিলে সর্বশেষ k6 নেয়। এটা শুধু ইনস্টল করে, টেস্ট চালায় না।",
      },
      changed: [{ kind: "add", text: { en: "k6 installed", bn: "k6 ইনস্টল হলো" } }],
    },
    {
      title: { en: "Run the smoke test", bn: "স্মোক টেস্ট চালান" },
      body: {
        en: "grafana/run-k6-action wraps k6 run. The smoke test uses 1 VU for about 10 seconds. The p(95) here is an example number, 420 ms.",
        bn: "grafana/run-k6-action হলো k6 run-এর wrapper। smoke test 1 VU নিয়ে প্রায় 10 s চলে। এখানে p(95) একটা উদাহরণ সংখ্যা, 420 ms।",
      },
      changed: [
        { kind: "add", text: { en: "Smoke test: 1 VU, 10 s", bn: "স্মোক টেস্ট: 1 VU, 10 s" } },
        { kind: "add", text: { en: "Measured p(95): 420 ms", bn: "মাপা p(95): 420 ms" } },
      ],
    },
    {
      title: { en: "Thresholds decide", bn: "Threshold সিদ্ধান্ত নেয়" },
      body: {
        en: "All thresholds pass: k6 exits with code 0. A threshold fails: exit code 99. Drag the limit below 420 ms, or to 1, and watch the code change.",
        bn: "সব threshold পাস করলে k6 exit code 0 দেয়। কোনোটা ফেল করলে exit code 99। সীমা 420 ms-এর নিচে বা 1-এ টানুন, কোড বদলাতে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Exit code: 0 or 99", bn: "এক্সিট কোড: 0 বা 99" } }],
    },
    {
      title: { en: "The job follows", bn: "জব তাকে অনুসরণ করে" },
      body: {
        en: "A CI system marks a step as failed when its command exits with a code that is not 0. So exit code 99 fails the job. Code 0 keeps it green.",
        bn: "কমান্ড 0 ছাড়া অন্য কোডে শেষ হলে CI সিস্টেম step-কে ব্যর্থ ধরে। তাই exit code 99 জব ব্যর্থ করে। কোড 0 জব সবুজ রাখে।",
      },
      changed: [
        { kind: "change", text: { en: "Build: green or red", bn: "বিল্ড: সবুজ বা লাল" } },
        { kind: "change", text: { en: "Job fails on code 99", bn: "কোড 99-এ জব ব্যর্থ" } },
      ],
    },
    {
      title: { en: "Report is kept", bn: "রিপোর্ট থেকে যায়" },
      body: {
        en: "if: always() runs the upload step even when the test step failed. The HTML report is kept as an artifact. You most want it after a failed run.",
        bn: "টেস্ট step ব্যর্থ হলেও if: always() upload step চালায়। HTML রিপোর্ট artifact হিসেবে থেকে যায়। ব্যর্থ run-এর পরেই এটা সবচেয়ে দরকার।",
      },
      changed: [{ kind: "add", text: { en: "Artifact: HTML report", bn: "artifact: HTML রিপোর্ট" } }],
    },
  ],
  learn: [
    { text: { en: "How a pull request starts k6 in CI", bn: "pull request কীভাবে CI-তে k6 চালায়" }, step: 2 },
    { text: { en: "Exit code 0 means pass, 99 means a threshold failed", bn: "exit code 0 মানে পাস, 99 মানে threshold ব্যর্থ" }, step: 3 },
    { text: { en: "Why a failed threshold fails the job", bn: "ব্যর্থ threshold কেন জব ব্যর্থ করে" }, step: 4 },
    { text: { en: "Why if: always() keeps the report", bn: "if: always() কেন রিপোর্ট রাখে" }, step: 5 },
  ],
  recap: {
    en: "A threshold limit that the measured p(95) cannot meet gives exit code 99 and a red job. The report is uploaded either way. The 420 ms is an example number.",
    bn: "মাপা p(95) যে সীমা পূরণ করতে পারে না, সেটা exit code 99 আর লাল জব দেয়। রিপোর্ট দুই ক্ষেত্রেই আপলোড হয়। 420 ms একটা উদাহরণ সংখ্যা।",
  },
};

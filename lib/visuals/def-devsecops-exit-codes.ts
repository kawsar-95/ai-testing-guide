import type { VisualDef } from "./defs.ts";

/** The text of the exit-codes visual. Numbers about commits and findings are example numbers. */
export const DEF: VisualDef = {
  id: "devsecops-exit-codes",
  title: { en: "Which scan fails the build?", bn: "কোন স্ক্যান বিল্ড ব্যর্থ করে?" },
  promise: {
    en: "Run four scanners and see which exit codes stop the pipeline. Then switch on the strict flags.",
    bn: "চারটা স্ক্যানার চালান আর দেখুন কোন exit code পাইপলাইন থামায়। তারপর কঠোর ফ্ল্যাগ চালু করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Commit starts the pipeline", bn: "কমিট পাইপলাইন শুরু করে" },
      body: {
        en: "A pull request starts the CI job. It runs four scanners and decides by exit code: a failed step fails the job. In this example every scanner finds one issue.",
        bn: "একটা pull request CI জব শুরু করে। জব চারটা স্ক্যানার চালায় আর exit code দেখে সিদ্ধান্ত নেয়: একটা ধাপ ব্যর্থ হলে জব ব্যর্থ। এই উদাহরণে প্রতিটা স্ক্যানার একটা সমস্যা পায়।",
      },
      changed: [{ kind: "add", text: { en: "CI job and four scanners", bn: "CI জব আর চারটা স্ক্যানার" } }],
    },
    {
      title: { en: "Semgrep exits 0", bn: "Semgrep ফেরত দেয় 0" },
      body: {
        en: "semgrep scan finds the issue but returns 0, so the step passes. Use the switch: with --error it returns 1 and the job fails.",
        bn: "semgrep scan সমস্যা পায় কিন্তু 0 ফেরত দেয়, তাই ধাপ পাস করে। সুইচ দিয়ে দেখুন: --error দিলে 1 ফেরত দেয় আর জব ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Semgrep: exit 0 by default", bn: "Semgrep: ডিফল্টে exit 0" } }, { kind: "change", text: { en: "--error makes it exit 1", bn: "--error দিলে exit 1" } }],
    },
    {
      title: { en: "Trivy exits 0", bn: "Trivy ফেরত দেয় 0" },
      body: {
        en: "Trivy also finds issues and returns 0 by default. Add --exit-code 1 to make it fail. With default flags the job is still green, with the flaws inside.",
        bn: "Trivy-ও সমস্যা পায় আর ডিফল্টে 0 ফেরত দেয়। ব্যর্থ করাতে --exit-code 1 যোগ করুন। ডিফল্ট ফ্ল্যাগে জব তবুও সবুজ, ভেতরে দুর্বলতা নিয়ে।",
      },
      changed: [{ kind: "add", text: { en: "Trivy: exit 0 by default", bn: "Trivy: ডিফল্টে exit 0" } }, { kind: "change", text: { en: "Green job, flaws inside", bn: "সবুজ জব, ভেতরে দুর্বলতা" } }],
    },
    {
      title: { en: "Gitleaks exits 1", bn: "Gitleaks ফেরত দেয় 1" },
      body: {
        en: "gitleaks git scans every commit and returns 1 when it finds a leak. There is nothing to add. With fetch-depth: 0 it sees all 40 commits (example number).",
        bn: "gitleaks git প্রতিটা commit স্ক্যান করে আর leak পেলে 1 ফেরত দেয়। যোগ করার কিছু নেই। fetch-depth: 0 থাকলে সে সব 40টা commit দেখে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Gitleaks: exit 1", bn: "Gitleaks: ফেরত exit 1" } }, { kind: "add", text: { en: "40 of 40 commits (example)", bn: "40-এর 40 commit (উদাহরণ)" } }],
    },
    {
      title: { en: "ZAP baseline: 1 or 2", bn: "ZAP baseline: 1 বা 2" },
      body: {
        en: "The ZAP baseline returns 1 for a FAIL and 2 for warnings only. Both are non-zero, so it already fails the job. This example has warnings only: exit 2.",
        bn: "ZAP baseline FAIL হলে 1 আর শুধু warning থাকলে 2 ফেরত দেয়। দুটোই শূন্য নয়, তাই সে এমনিতেই জব ব্যর্থ করায়। এই উদাহরণে শুধু warning: exit 2।",
      },
      changed: [{ kind: "add", text: { en: "ZAP: exit 2, warnings only", bn: "ZAP: exit 2, শুধু warning" } }],
    },
    {
      title: { en: "continue-on-error hides it", bn: "continue-on-error লুকায়" },
      body: {
        en: "A step with continue-on-error: true no longer fails the job. The exit codes stay non-zero, yet the job is green and the findings are still there.",
        bn: "continue-on-error: true থাকা ধাপ আর জব ব্যর্থ করে না। exit code শূন্য নয়ই থাকে, তবুও জব সবুজ আর সমস্যাগুলো থেকেই যায়।",
      },
      changed: [{ kind: "add", text: { en: "continue-on-error: true", bn: "continue-on-error: true ধাপে" } }, { kind: "change", text: { en: "Job turns green", bn: "জব সবুজ হয়ে যায়" } }],
    },
    {
      title: { en: "Shallow checkout", bn: "অগভীর চেকআউট" },
      body: {
        en: "actions/checkout fetches one commit by default. Without fetch-depth: 0, Gitleaks scans 1 of 40 commits (example) and misses a secret deleted later. It exits 0.",
        bn: "actions/checkout ডিফল্টে একটা commit আনে। fetch-depth: 0 ছাড়া Gitleaks 40টার মধ্যে 1টা commit স্ক্যান করে (উদাহরণ) আর পরে মুছে ফেলা secret ধরতে পারে না। সে 0 ফেরত দেয়।",
      },
      changed: [{ kind: "change", text: { en: "Gitleaks scans 1 of 40", bn: "Gitleaks স্ক্যান করে 1/40" } }, { kind: "change", text: { en: "Deleted secret missed", bn: "মুছে ফেলা secret মিস" } }],
    },
  ],
  learn: [
    { text: { en: "The default exit code of each scanner", bn: "প্রতিটা স্ক্যানারের ডিফল্ট exit code" }, step: 4 },
    { text: { en: "Which flags make Semgrep and Trivy fail", bn: "কোন ফ্ল্যাগ Semgrep ও Trivy-কে ব্যর্থ করায়" }, step: 2 },
    { text: { en: "How a green job can hide findings", bn: "সবুজ জব কীভাবে সমস্যা লুকাতে পারে" }, step: 5 },
    { text: { en: "Why Gitleaks needs the full history", bn: "Gitleaks-এর কেন পুরো history দরকার" }, step: 6 },
  ],
  recap: {
    en: "Semgrep and Trivy exit 0 on findings until you add --error and --exit-code 1. Gitleaks and ZAP already fail. continue-on-error and a shallow checkout can hide a failure. Commit counts are examples.",
    bn: "--error আর --exit-code 1 না দেওয়া পর্যন্ত Semgrep ও Trivy সমস্যা পেলেও 0 ফেরত দেয়। Gitleaks আর ZAP এমনিতেই ব্যর্থ করায়। continue-on-error আর অগভীর চেকআউট ব্যর্থতা লুকাতে পারে। commit সংখ্যা উদাহরণ।",
  },
};

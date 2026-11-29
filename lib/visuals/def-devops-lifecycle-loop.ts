import type { VisualDef } from "./defs.ts";

/** The text of the DevOps loop visual. The numbers (30 commits a week and so on) are example numbers. */
export const DEF: VisualDef = {
  id: "devops-lifecycle-loop",
  title: { en: "The DevOps loop and its metrics", bn: "DevOps লুপ আর তার মেট্রিক" },
  promise: {
    en: "Run a change around plan, develop, deliver and operate, then see how small batches help.",
    bn: "একটা change-কে plan, develop, deliver আর operate ঘুরিয়ে আনুন, তারপর দেখুন ছোট ব্যাচ কীভাবে সাহায্য করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Plan a change", bn: "একটা change পরিকল্পনা" },
      body: {
        en: "The lifecycle has four phases: plan, develop, deliver, operate. Each phase relies on the others. A team plans a change, and it goes round the loop.",
        bn: "লাইফসাইকেলে চারটা ফেজ: plan, develop, deliver, operate। প্রতিটা ফেজ অন্যগুলোর ওপর নির্ভর করে। টিম একটা change পরিকল্পনা করে, আর সেটা লুপে ঘোরে।",
      },
      changed: [{ kind: "add", text: { en: "Four phases in a ring", bn: "রিংয়ে চারটা ফেজ" } }],
    },
    {
      title: { en: "Develop and merge", bn: "ডেভেলপ আর merge" },
      body: {
        en: "Developers regularly merge their changes into a central repository. In this example, 30 commits come in each week (example numbers).",
        bn: "ডেভেলপাররা নিয়মিত তাদের change একটা central repository-তে merge করেন। এই উদাহরণে প্রতি সপ্তাহে 30টা commit আসে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "30 commits a week (example)", bn: "সপ্তাহে 30টা commit (নমুনা)" } }],
    },
    {
      title: { en: "Deliver through tests", bn: "টেস্টের মধ্য দিয়ে deliver" },
      body: {
        en: "Continuous delivery builds, tests and prepares each change for release to production. The commits go out in groups. Each group is one deployment.",
        bn: "Continuous delivery প্রতিটা change build, test আর production release-এর জন্য তৈরি করে। commit-গুলো দলে দলে যায়। প্রতিটা দল একটা deployment।",
      },
      changed: [{ kind: "add", text: { en: "Commits grouped by deployment", bn: "deployment অনুযায়ী commit-এর দল" } }],
    },
    {
      title: { en: "Operate in production", bn: "production-এ চালানো" },
      body: {
        en: "The deployment reaches production and the team operates it. Continuous monitoring gives real-time visibility into the performance and health of the application.",
        bn: "deployment production-এ পৌঁছায় আর টিম সেটা চালায়। Continuous monitoring অ্যাপ্লিকেশনের performance আর health-এর real-time দৃশ্যমানতা দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Change live in production", bn: "change production-এ চালু" } }],
    },
    {
      title: { en: "Insight flows back", bn: "insight ফিরে আসে" },
      body: {
        en: "Monitoring closes the loop. Its insights help the team mitigate issues in real time, and improve the application in future development cycles.",
        bn: "Monitoring লুপটা পূর্ণ করে। এর insight টিমকে real time-এ সমস্যা কমাতে আর পরের development cycle-এ অ্যাপ্লিকেশন ভালো করতে সাহায্য করে।",
      },
      changed: [{ kind: "add", text: { en: "Insight arrow back to plan", bn: "plan-এ ফেরা insight তীর" } }],
    },
    {
      title: { en: "Make the batch bigger", bn: "ব্যাচ বড় করুন" },
      body: {
        en: "Drag the slider to put more commits in each deployment. Deploys per week fall and change lead time grows, because each commit waits for its batch to fill (example numbers).",
        bn: "স্লাইডার টেনে প্রতিটা deployment-এ বেশি commit দিন। সপ্তাহে deploy কমে আর change lead time বাড়ে, কারণ প্রতিটা commit ব্যাচ ভরার অপেক্ষায় থাকে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Fewer deploys, longer lead time", bn: "কম deploy, বেশি lead time" } }],
    },
    {
      title: { en: "A failure hits", bn: "একটা ব্যর্থতা ঘটে" },
      body: {
        en: "One bad commit is in this week's work. The deployment that holds it fails. Every commit in that deployment is a suspect. Watch the Suspects chip (example numbers).",
        bn: "এই সপ্তাহের কাজে একটা খারাপ commit আছে। যে deployment-এ সেটা আছে তা ব্যর্থ হয়। সেই deployment-এর প্রতিটা commit সন্দেহভাজন। Suspects চিপ দেখুন (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Failed deployment, suspects", bn: "ব্যর্থ deployment, সন্দেহভাজন" } }, { kind: "add", text: { en: "Change fail rate chip", bn: "Change fail rate চিপ" } }],
    },
    {
      title: { en: "Small batches find it fast", bn: "ছোট ব্যাচে দ্রুত খোঁজা" },
      body: {
        en: "Drag the slider to 1. Small, frequent updates make each deployment less risky, and the team can find the last deployment that caused an error. One suspect is left.",
        bn: "স্লাইডার 1-এ টানুন। ছোট, ঘন ঘন update প্রতিটা deployment-এর ঝুঁকি কমায়, আর টিম কোন শেষ deployment-এ error এসেছে তা খুঁজে পায়। সন্দেহভাজন থাকে একটাই।",
      },
      changed: [{ kind: "change", text: { en: "Suspects fall to one commit", bn: "সন্দেহভাজন নেমে একটা commit" } }],
    },
  ],
  learn: [
    { text: { en: "The loop: plan, develop, deliver, operate", bn: "লুপ: plan, develop, deliver, operate" }, step: 3 },
    { text: { en: "How monitoring sends insight back", bn: "monitoring কীভাবে insight ফেরত পাঠায়" }, step: 4 },
    { text: { en: "Deployment frequency and change lead time", bn: "Deployment frequency আর change lead time" }, step: 5 },
    { text: { en: "Why small batches have fewer suspects", bn: "ছোট ব্যাচে কেন সন্দেহভাজন কম" }, step: 7 },
  ],
  recap: {
    en: "Bigger batches mean fewer deploys, a longer change lead time and more suspects when a deployment fails. Small, frequent updates make each deployment less risky. The numbers are examples.",
    bn: "বড় ব্যাচ মানে কম deploy, বেশি change lead time আর deployment ব্যর্থ হলে বেশি সন্দেহভাজন। ছোট, ঘন ঘন update প্রতিটা deployment-এর ঝুঁকি কমায়। সংখ্যাগুলো নমুনা।",
  },
};

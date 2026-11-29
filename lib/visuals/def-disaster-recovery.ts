import type { VisualDef } from "./defs.ts";

/** The text of the disaster recovery visual. Recovery times are example numbers; the page gives only the order. */
export const DEF: VisualDef = {
  id: "disaster-recovery",
  title: { en: "RTO, RPO, and four strategies", bn: "RTO, RPO এবং চারটা স্ট্র্যাটেজি" },
  promise: {
    en: "Pick a strategy and see the downtime and the data loss against the targets.",
    bn: "একটা স্ট্র্যাটেজি বাছুন আর লক্ষ্যের সঙ্গে বন্ধ থাকার সময় ও ডেটা হারানো মিলিয়ে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Disaster strikes", bn: "ডিজাস্টার ঘটে" },
      body: {
        en: "A data center floods, or a bad script deletes the production database. The service stops. The timeline below starts at this failure.",
        bn: "একটা ডেটা সেন্টারে বন্যা হয়, বা একটা খারাপ স্ক্রিপ্ট প্রোডাকশন ডেটাবেস মুছে ফেলে। সার্ভিস বন্ধ হয়। নিচের টাইমলাইন এই ফেইলিউর থেকে শুরু।",
      },
      changed: [
        { kind: "add", text: { en: "Primary region is down", bn: "প্রাইমারি রিজিয়ন বন্ধ" } },
        { kind: "add", text: { en: "Failure marker on the timeline", bn: "টাইমলাইনে ফেইলিউরের চিহ্ন" } },
      ],
    },
    {
      title: { en: "Last recovery point", bn: "শেষ রিকভারি পয়েন্ট" },
      body: {
        en: "RPO is the longest acceptable time since the last recovery point. It sets how much data you lose. Backups are taken only now and then. Example: one every 4 hours.",
        bn: "RPO হলো শেষ রিকভারি পয়েন্ট থেকে সর্বোচ্চ যতটা সময় মেনে নেওয়া যায়। এটা ঠিক করে কতটা ডেটা হারাবে। ব্যাকআপ মাঝে মাঝে নেওয়া হয়। উদাহরণ: প্রতি 4 ঘণ্টায় একবার।",
      },
      changed: [{ kind: "add", text: { en: "RPO bar: 4 h of data", bn: "RPO বার: 4 h ডেটা" } }],
    },
    {
      title: { en: "The recovery clock", bn: "রিকভারির ঘড়ি" },
      body: {
        en: "RTO is the longest acceptable delay between the stop and the return of the service. It includes detecting, switching and restoring. Backup and restore redeploys everything. Example numbers.",
        bn: "RTO হলো সার্ভিস বন্ধ হওয়া আর ফিরে আসার মধ্যে সর্বোচ্চ যতটা দেরি মেনে নেওয়া যায়। এতে ধরা, সুইচ করা ও রিস্টোর ধরতে হয়। Backup and restore সবকিছু আবার ডিপ্লয় করে। নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "RTO bar: 8 h (example)", bn: "RTO বার: 8 h (নমুনা)" } },
        { kind: "add", text: { en: "Second Region: data only", bn: "দ্বিতীয় রিজিয়ন: শুধু ডেটা" } },
      ],
    },
    {
      title: { en: "Warmer, faster, pricier", bn: "গরম, দ্রুত, দামি" },
      body: {
        en: "Try the four strategies. Each one keeps more of the second Region ready, so recovery is shorter. Cost and complexity rise too. The cost order is from the page. The times are example numbers.",
        bn: "চারটা স্ট্র্যাটেজি চেষ্টা করুন। প্রতিটা দ্বিতীয় রিজিয়নের আরও বেশি প্রস্তুত রাখে, তাই রিকভারি ছোট হয়। খরচ ও জটিলতাও বাড়ে। খরচের ক্রম পেজ থেকে। সময়গুলো নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Cost rank row", bn: "খরচের ক্রমের সারি" } },
        { kind: "change", text: { en: "Warmer: shorter RTO", bn: "যত গরম, তত ছোট RTO" } },
      ],
    },
    {
      title: { en: "Check the targets", bn: "লক্ষ্য মেলান" },
      body: {
        en: "Example targets from the page: RPO 15 minutes, RTO 1 hour. A backup every 4 hours loses up to 4 hours of data, so that plan fails on paper. Only warmer strategies meet both.",
        bn: "পেজের উদাহরণ লক্ষ্য: RPO 15 মিনিট, RTO 1 ঘণ্টা। প্রতি 4 ঘণ্টার ব্যাকআপে 4 ঘণ্টা পর্যন্ত ডেটা হারায়, তাই প্ল্যান কাগজেই ব্যর্থ। শুধু গরম স্ট্র্যাটেজি দুটোই পূরণ করে।",
      },
      changed: [{ kind: "add", text: { en: "Target lines: 15 min, 1 h", bn: "লক্ষ্যের রেখা: 15 min, 1 h" } }],
    },
    {
      title: { en: "A copy copies deletes", bn: "কপি মুছে ফেলাও কপি করে" },
      body: {
        en: "A storage system that copies every change to a second site also copies a deletion or a corruption. High availability is not DR. Only a point-in-time backup gets the data back.",
        bn: "যে স্টোরেজ সিস্টেম প্রতিটা পরিবর্তন দ্বিতীয় সাইটে কপি করে, সে মুছে ফেলা বা করাপশনও কপি করে। হাই অ্যাভেইলেবিলিটি DR নয়। শুধু পয়েন্ট-ইন-টাইম ব্যাকআপ ডেটা ফেরত আনে।",
      },
      changed: [
        { kind: "change", text: { en: "The delete reaches the copy", bn: "মুছে ফেলা কপিতেও পৌঁছায়" } },
        { kind: "add", text: { en: "Backup stays intact", bn: "ব্যাকআপ অক্ষত থাকে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What RPO and RTO each measure", bn: "RPO আর RTO প্রতিটা কী মাপে" }, step: 2 },
    { text: { en: "Why a backup interval sets the data loss", bn: "ব্যাকআপের ব্যবধান কেন ডেটা হারানো ঠিক করে" }, step: 1 },
    { text: { en: "How the four strategies trade cost for recovery time", bn: "চারটা স্ট্র্যাটেজি কীভাবে খরচের বিনিময়ে রিকভারির সময় কমায়" }, step: 3 },
    { text: { en: "Why a mirrored copy is not a backup", bn: "মিরর করা কপি কেন ব্যাকআপ নয়" }, step: 5 },
  ],
  recap: {
    en: "RPO is the data you can lose, RTO is the time you can be down. Warmer strategies cut RTO and cost more. A mirror copies deletes, so keep point-in-time backups. Recovery times here are examples.",
    bn: "RPO হলো যে ডেটা হারাতে পারেন, RTO হলো যতক্ষণ বন্ধ থাকতে পারেন। গরম স্ট্র্যাটেজি RTO কমায় কিন্তু খরচ বাড়ায়। মিরর মুছে ফেলাও কপি করে, তাই পয়েন্ট-ইন-টাইম ব্যাকআপ রাখুন। এখানকার রিকভারির সময় নমুনা।",
  },
};

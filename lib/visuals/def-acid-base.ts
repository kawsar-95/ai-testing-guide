import type { VisualDef } from "./defs.ts";

/** The text of the ACID visual. */
export const DEF: VisualDef = {
  id: "acid-base",
  title: { en: "A transfer that fails halfway", bn: "মাঝপথে ব্যর্থ হওয়া ট্রান্সফার" },
  promise: {
    en: "Ana sends 40 credits to Ben and the server fails. Switch the transaction on and off, and see where the credits go.",
    bn: "Ana, Ben-কে 40 ক্রেডিট পাঠায় আর সার্ভার ব্যর্থ হয়। ট্রানজেকশন চালু-বন্ধ করে দেখুন ক্রেডিট কোথায় যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Two accounts", bn: "দুটি অ্যাকাউন্ট" },
      body: {
        en: "A learning platform sells course credits. Ana has 100 credits and Ben has 20. Together they hold 120.",
        bn: "একটি লার্নিং প্ল্যাটফর্ম কোর্স ক্রেডিট বিক্রি করে। Ana-র আছে 100 ক্রেডিট, Ben-এর 20। দুজনের মোট 120।",
      },
      changed: [{ kind: "add", text: { en: "Ana 100, Ben 20, total 120", bn: "Ana 100, Ben 20, মোট 120" } }],
    },
    {
      title: { en: "One payment, two updates", bn: "একটি পেমেন্ট, দুটি আপডেট" },
      body: {
        en: "Ana sends 40 to Ben. That needs two separate updates: remove 40 from Ana, then add 40 to Ben. A transaction groups them as one operation.",
        bn: "Ana, Ben-কে 40 পাঠায়। এর জন্য দুটি আলাদা আপডেট লাগে: Ana থেকে 40 কাটা, তারপর Ben-এ 40 যোগ করা। ট্রানজেকশন (transaction) এ দুটিকে একটি কাজ হিসেবে বাঁধে।",
      },
      changed: [{ kind: "add", text: { en: "Two updates, one payment", bn: "একটি পেমেন্টে দুটি আপডেট" } }],
    },
    {
      title: { en: "The first update runs", bn: "প্রথম আপডেট চলে" },
      body: {
        en: "40 leave Ana. Without a transaction, anyone who looks now sees Ana at 60. With one, other sessions do not see this unfinished change.",
        bn: "Ana থেকে 40 কাটা হলো। ট্রানজেকশন ছাড়া এখন যে দেখবে সে Ana-কে 60 দেখবে। ট্রানজেকশন থাকলে অন্য সেশন এই অসমাপ্ত পরিবর্তন দেখে না।",
      },
      changed: [{ kind: "change", text: { en: "Ana drops to 60 (plain mode)", bn: "Ana নেমে 60 (ট্রানজেকশন ছাড়া)" } }, { kind: "add", text: { en: "Update 1 runs", bn: "১ম আপডেট চলে" } }],
    },
    {
      title: { en: "The server fails", bn: "সার্ভার ব্যর্থ হয়" },
      body: {
        en: "The server fails after the first step. The second update, adding 40 to Ben, never runs.",
        bn: "প্রথম ধাপের পর সার্ভার ব্যর্থ হয়। দ্বিতীয় আপডেট, অর্থাৎ Ben-এ 40 যোগ করা, আর চলে না।",
      },
      changed: [{ kind: "add", text: { en: "Server fails", bn: "সার্ভার ব্যর্থ" } }, { kind: "change", text: { en: "Update 2 never runs", bn: "২য় আপডেট চলে না" } }],
    },
    {
      title: { en: "All or nothing", bn: "সব, নয়তো কিছুই না" },
      body: {
        en: "With a transaction, the database cancels it and Ana still has 100. Without one, Ana stays at 60 and Ben at 20: 40 credits are gone from the total.",
        bn: "ট্রানজেকশন থাকলে ডেটাবেস সেটি বাতিল করে, আর Ana-র তখনো 100 থাকে। না থাকলে Ana 60 আর Ben 20 থেকে যায়: মোট থেকে 40 ক্রেডিট হারিয়ে গেছে।",
      },
      changed: [{ kind: "change", text: { en: "Transaction cancels update 1", bn: "ট্রানজেকশন ১ম আপডেট বাতিল করে" } }, { kind: "change", text: { en: "Plain mode: total drops to 80", bn: "ট্রানজেকশন ছাড়া: মোট 80" } }],
    },
    {
      title: { en: "When nothing fails", bn: "যখন কিছুই ব্যর্থ হয় না" },
      body: {
        en: "If both updates succeed, the transaction commits. Ana has 60 and Ben has 60. This is the same with or without a transaction. The difference shows only when something fails.",
        bn: "দুটি আপডেটই সফল হলে ট্রানজেকশন কমিট (commit) হয়। Ana-র 60, Ben-এর 60। ট্রানজেকশন থাকুক বা না থাকুক, ফল একই। পার্থক্য দেখা যায় শুধু কিছু ব্যর্থ হলে।",
      },
      changed: [{ kind: "change", text: { en: "Both updates saved", bn: "দুটি আপডেটই সেভ" } }, { kind: "change", text: { en: "Ana 60, Ben 60", bn: "Ana-র ৬০, Ben-এর ৬০" } }],
    },
  ],
  learn: [
    { text: { en: "Why a payment is two updates", bn: "একটি পেমেন্ট কেন দুটি আপডেট" }, step: 1 },
    { text: { en: "What a server failure leaves behind", bn: "সার্ভার ব্যর্থ হলে কী পড়ে থাকে" }, step: 3 },
    { text: { en: "How a transaction cancels half a job", bn: "ট্রানজেকশন কীভাবে অর্ধেক কাজ বাতিল করে" }, step: 4 },
    { text: { en: "What all or nothing means", bn: "সব, নয়তো কিছুই না মানে কী" }, step: 4 },
  ],
  recap: {
    en: "Atomicity means all the steps happen, or none do. The numbers are the tutorial's own example, not a real system.",
    bn: "অ্যাটমিসিটি (Atomicity) মানে সব ধাপ ঘটে, অথবা একটিও ঘটে না। সংখ্যাগুলো টিউটোরিয়ালের নিজস্ব উদাহরণ, কোনো আসল সিস্টেমের নয়।",
  },
};

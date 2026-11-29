import type { VisualDef } from "./defs.ts";

/** The text of the database federation visual. */
export const DEF: VisualDef = {
  id: "database-federation",
  title: { en: "Split by function, joins get hard", bn: "কাজ অনুযায়ী ভাগ, জয়েন কঠিন" },
  promise: {
    en: "Split one database into one for each area, then watch a join turn into two queries.",
    bn: "একটি ডেটাবেসকে প্রতি এলাকায় একটি করে ভাগ করুন, তারপর দেখুন একটি জয়েন দুটি কুয়েরি হয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One big database", bn: "একটি বড় ডেটাবেস" },
      body: {
        en: "A learning platform keeps students, courses, payments and logs in one database. The page “my invoices” needs courses and payments, and one SQL join does it in one query.",
        bn: "একটি লার্নিং প্ল্যাটফর্ম স্টুডেন্ট, কোর্স, পেমেন্ট আর লগ একটি ডেটাবেসে রাখে। “my invoices” পাতায় কোর্স ও পেমেন্ট লাগে, আর একটি SQL জয়েন একটি কুয়েরিতে তা করে।",
      },
      changed: [{ kind: "add", text: { en: "One database, one query", bn: "একটি ডেটাবেস, একটি কুয়েরি" } }],
    },
    {
      title: { en: "Split by area", bn: "এলাকা ধরে ভাগ" },
      body: {
        en: "The team splits it by area: a students, a courses and a payments database. Each one holds a different kind of data. This is functional partitioning, not sharding. These are the page's own example names.",
        bn: "টিম এলাকা ধরে ভাগ করে: students, courses আর payments ডেটাবেস। প্রতিটি আলাদা ধরনের ডেটা রাখে। এটি ফাংশনাল পার্টিশনিং, শার্ডিং নয়। নামগুলো পাতার নিজের উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Three databases, one per area", bn: "তিনটি ডেটাবেস, এলাকা প্রতি একটি" } }],
    },
    {
      title: { en: "Ask one database", bn: "একটি ডেটাবেসকে জিজ্ঞেস" },
      body: {
        en: "A query can now name the partition it needs. The course page needs courses only. “My invoices” starts with payments. Use the switch to compare the two pages.",
        bn: "কুয়েরি এখন যে পার্টিশন দরকার তার নাম দিতে পারে। কোর্স পাতায় শুধু courses লাগে। “my invoices” শুরু করে payments দিয়ে। সুইচ দিয়ে দুটি পাতা তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Query 1 goes to one database", bn: "কুয়েরি 1 একটি ডেটাবেসে যায়" } }],
    },
    {
      title: { en: "Take a key", bn: "একটি কী নিন" },
      body: {
        en: "A join is harder. The app takes a key from the first answer, such as a course id. The course page has all it needs, so it stops here. “My invoices” cannot stop yet.",
        bn: "জয়েন কঠিন। অ্যাপ প্রথম উত্তর থেকে একটি কী নেয়, যেমন course id। কোর্স পাতার সবকিছু আছে, তাই এখানেই থামে। “my invoices” এখনো থামতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "A key taken from the answer", bn: "উত্তর থেকে নেওয়া একটি কী" } }],
    },
    {
      title: { en: "Ask the second one", bn: "দ্বিতীয়টিকে জিজ্ঞেস" },
      body: {
        en: "For “my invoices” the app runs a second query on courses, with the key. Before the split one SQL join did this. Now it is two queries on two databases.",
        bn: "“my invoices”-এর জন্য অ্যাপ কী দিয়ে courses-এ দ্বিতীয় কুয়েরি চালায়। ভাগ করার আগে একটি SQL জয়েন এটি করত। এখন দুটি ডেটাবেসে দুটি কুয়েরি।",
      },
      changed: [{ kind: "change", text: { en: "Queries: 1 → 2 (my invoices)", bn: "কুয়েরি: 1 → 2 (my invoices)" } }],
    },
    {
      title: { en: "Join in the app", bn: "অ্যাপে জয়েন" },
      body: {
        en: "The app joins the two results in its own code. The database no longer protects the link between payments and courses. The app is responsible for referential integrity.",
        bn: "অ্যাপ নিজের কোডে দুটি রেজাল্ট জয়েন করে। payments আর courses-এর মাঝের লিংক ডেটাবেস আর রক্ষা করে না। referential integrity-র দায়িত্ব অ্যাপের।",
      },
      changed: [{ kind: "add", text: { en: "The app keeps the links", bn: "অ্যাপ লিংকগুলো রাখে" } }],
    },
    {
      title: { en: "Two writes, two commits", bn: "দুটি লেখা, দুটি কমিট" },
      body: {
        en: "An action that writes to two databases is not one transaction. If one database stops in the middle, one write is saved and the other is not. Example numbers: 1 of 2 saved.",
        bn: "দুটি ডেটাবেসে লেখা একটি কাজ একটি ট্রানজেকশন নয়। মাঝখানে একটি ডেটাবেস থামলে একটি লেখা সেভ হয়, অন্যটি হয় না। নমুনা সংখ্যা: 2-এর মধ্যে 1টি সেভ।",
      },
      changed: [{ kind: "add", text: { en: "Two commits can disagree", bn: "দুটি কমিট না মিলতে পারে" } }],
    },
    {
      title: { en: "One database fails", bn: "একটি ডেটাবেস ব্যর্থ" },
      body: {
        en: "If one instance fails, only its partition is unavailable. Here payments is down (an example). The course page still works. “My invoices” needs payments, so it fails.",
        bn: "একটি ইনস্ট্যান্স ব্যর্থ হলে শুধু তার পার্টিশন পাওয়া যায় না। এখানে payments বন্ধ (নমুনা)। কোর্স পাতা চলে। “my invoices”-এ payments লাগে, তাই ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "Only payments is down", bn: "শুধু payments বন্ধ" } }, { kind: "change", text: { en: "Pages need all their databases", bn: "পাতার সব ডেটাবেস লাগে" } }],
    },
  ],
  learn: [
    { text: { en: "A query can name one partition", bn: "কুয়েরি একটি পার্টিশনের নাম দিতে পারে" }, step: 2 },
    { text: { en: "Why a join becomes two queries", bn: "জয়েন কেন দুটি কুয়েরি হয়" }, step: 4 },
    { text: { en: "The app keeps the links", bn: "লিংক রাখে অ্যাপ" }, step: 5 },
    { text: { en: "Writes to two databases can split", bn: "দুই ডেটাবেসে লেখা আলাদা হতে পারে" }, step: 6 },
    { text: { en: "One failure hits only its area", bn: "একটি ব্যর্থতা শুধু তার এলাকায়" }, step: 7 },
  ],
  recap: {
    en: "After the split, a query on one area stays one query, but a join becomes two queries plus code in the app. The app also keeps the links and the cross-database writes. A failure hits only its own area.",
    bn: "ভাগ করার পর এক এলাকার কুয়েরি একটিই থাকে, কিন্তু জয়েন হয় দুটি কুয়েরি আর অ্যাপের কোড। লিংক আর একাধিক ডেটাবেসে লেখাও অ্যাপ সামলায়। ব্যর্থতা শুধু নিজের এলাকায় লাগে।",
  },
};

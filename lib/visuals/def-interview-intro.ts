import type { VisualDef } from "./defs.ts";

/** The text of the interview-intro visual. */
export const DEF: VisualDef = {
  id: "interview-intro",
  title: { en: "Five steps of a design answer", bn: "ডিজাইন উত্তরের পাঁচ ধাপ" },
  promise: {
    en: "Walk one question through clarify, estimate, draw, deep dive, and trade-offs, and see a rough number get firm.",
    bn: "একটা প্রশ্ন clarify, estimate, draw, deep dive আর trade-offs দিয়ে চালান, আর দেখুন মোটামুটি সংখ্যা পাকা হয়ে ওঠে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Clarify: ask first", bn: "Clarify: আগে জিজ্ঞেস করুন" },
      body: {
        en: "The question is vague, such as “design a chat app”. Treat the interviewer as a customer. Ask who it is for, how big it is, and what is out of scope.",
        bn: "প্রশ্নটা অস্পষ্ট, যেমন “একটা চ্যাট অ্যাপ ডিজাইন করুন”। ইন্টারভিউয়ারকে কাস্টমার ভাবুন। জিজ্ঞেস করুন এটা কার জন্য, কত বড়, আর কী স্কোপের বাইরে।",
      },
      changed: [{ kind: "add", text: { en: "Questions to the interviewer", bn: "ইন্টারভিউয়ারকে প্রশ্ন" } }, { kind: "add", text: { en: "Assumptions written down", bn: "অ্যাসাম্পশন লেখা হলো" } }],
    },
    {
      title: { en: "Estimate: round numbers", bn: "Estimate: গোল সংখ্যা" },
      body: {
        en: "Say your numbers out loud and round them. 10 million users, 10 requests each a day: 100 million a day. Divide by 86,400 seconds: about 1,200 requests a second. Move the slider.",
        bn: "সংখ্যাগুলো জোরে বলুন আর গোল করুন। 10 million ব্যবহারকারী, প্রত্যেকে দিনে 10টা অনুরোধ: দিনে 100 million। 86,400 সেকেন্ড দিয়ে ভাগ: প্রায় 1,200 req/s। স্লাইডার সরান।",
      },
      changed: [{ kind: "add", text: { en: "Requests a day", bn: "দিনে অনুরোধ" } }, { kind: "add", text: { en: "Average req/s", bn: "গড় req/s" } }],
    },
    {
      title: { en: "Draw: boxes and arrows", bn: "Draw: বক্স আর তীর" },
      body: {
        en: "Draw a high-level design: clients, a service, and storage, with arrows for the data flow. The number from the estimate tells you how big the boxes must be.",
        bn: "একটা হাই-লেভেল ডিজাইন আঁকুন: ক্লায়েন্ট, একটা সার্ভিস আর স্টোরেজ, ডেটা ফ্লো-র জন্য তীর দিয়ে। এস্টিমেটের সংখ্যা বলে বক্সগুলো কত বড় হবে।",
      },
      changed: [{ kind: "add", text: { en: "Clients, service, storage", bn: "ক্লায়েন্ট, সার্ভিস, স্টোরেজ" } }],
    },
    {
      title: { en: "Deep dive: riskiest part", bn: "Deep dive: ঝুঁকির অংশ" },
      body: {
        en: "Pick the part that carries the most risk and go deeper. Cover metrics, bottlenecks, points of failure, redundancy, and logs that help debugging.",
        bn: "যে অংশে ঝুঁকি সবচেয়ে বেশি, সেটা বেছে গভীরে যান। মেট্রিক, বটলনেক, ফেইলিউর পয়েন্ট, রিডান্ডেন্সি আর ডিবাগের লগ নিয়ে বলুন।",
      },
      changed: [{ kind: "change", text: { en: "One box in focus", bn: "একটা বক্সে ফোকাস" } }],
    },
    {
      title: { en: "Trade-offs: compare options", bn: "Trade-offs: অপশন তুলনা" },
      body: {
        en: "If more than one design can work, compare the trade-offs, choose one, and explain why. Also name growth: what do two times and ten times do to the design?",
        bn: "একাধিক ডিজাইন কাজ করলে ট্রেড-অফ তুলনা করুন, একটা বেছে নিন, আর কেন তা বলুন। বৃদ্ধিও বলুন: দুই গুণ আর দশ গুণে ডিজাইনের কী হয়?",
      },
      changed: [{ kind: "add", text: { en: "Option A against option B", bn: "অপশন A বনাম অপশন B" } }, { kind: "add", text: { en: "Growth: 2x and 10x", bn: "বৃদ্ধি: 2x আর 10x" } }],
    },
    {
      title: { en: "Break it: skip clarifying", bn: "ভাঙুন: clarify বাদ" },
      body: {
        en: "Now draw before asking. The design rests on guessed assumptions, and the numbers may not match the need. This is a common mistake: drawing before asking.",
        bn: "এবার প্রশ্ন করার আগেই আঁকুন। ডিজাইন আন্দাজি অ্যাসাম্পশনের ওপর দাঁড়ায়, আর সংখ্যা চাহিদার সাথে নাও মিলতে পারে। এটা একটা সাধারণ ভুল: প্রশ্ন করার আগে আঁকা।",
      },
      changed: [{ kind: "change", text: { en: "Clarify skipped", bn: "Clarify বাদ পড়ল" } }, { kind: "add", text: { en: "Guessed scope", bn: "আন্দাজি স্কোপ" } }],
    },
    {
      title: { en: "Answer fits the need", bn: "উত্তর চাহিদার সাথে মেলে" },
      body: {
        en: "With all five steps, the answer rests on stated assumptions. One rounded sum turned “popular” into a requests-a-second number that you can compare with the design.",
        bn: "পাঁচটা ধাপ থাকলে উত্তর বলা অ্যাসাম্পশনের ওপর দাঁড়ায়। একটা গোল হিসাব “জনপ্রিয়”-কে এমন একটা req/s সংখ্যা বানাল, যা আপনি ডিজাইনের সাথে মেলাতে পারেন।",
      },
      changed: [{ kind: "change", text: { en: "All five steps done", bn: "পাঁচটা ধাপ শেষ" } }],
    },
  ],
  learn: [
    { text: { en: "The five steps of a design answer", bn: "ডিজাইন উত্তরের পাঁচ ধাপ" }, step: 4 },
    { text: { en: "Why you ask before you draw", bn: "আঁকার আগে কেন জিজ্ঞেস করবেন" }, step: 5 },
    { text: { en: "How to round a sum to req/s", bn: "হিসাব গোল করে req/s বের করা" }, step: 1 },
    { text: { en: "Why you compare options", bn: "অপশন কেন তুলনা করবেন" }, step: 4 },
  ],
  recap: {
    en: "Clarify, estimate, draw, go deep, and compare trade-offs. Skip the first step and you build on guesses. Only 10 million users is from the page; other counts are examples.",
    bn: "Clarify, estimate, draw, গভীরে যান, আর ট্রেড-অফ তুলনা করুন। প্রথম ধাপ বাদ দিলে আন্দাজের ওপর বানাতে হয়। শুধু 10 million ব্যবহারকারী পেজের সংখ্যা; বাকিগুলো উদাহরণ।",
  },
};

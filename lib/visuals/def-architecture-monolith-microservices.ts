import type { VisualDef } from "./defs.ts";

/** The text of the monolith / modular monolith / microservices visual. Call and unit counts are example numbers. */
export const DEF: VisualDef = {
  id: "architecture-monolith-microservices",
  title: { en: "Three ways to split an LMS", bn: "একটা LMS ভাগ করার তিনটা উপায়" },
  promise: {
    en: "Slide from monolith to microservices and watch deploy units, network calls, and things to monitor change.",
    bn: "মনোলিথ থেকে মাইক্রোসার্ভিসে স্লাইড করুন আর দেখুন ডিপ্লয় ইউনিট, নেটওয়ার্ক কল ও নজরে রাখার জিনিস কীভাবে বদলায়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "One unit, one code base", bn: "একটাই ইউনিট, একটাই কোড" },
      body: {
        en: "A monolith is one application with one code base. You build, test, and deploy it as one unit. The LMS jobs user, course, payment, and notification all live inside.",
        bn: "মনোলিথ হলো একটা কোড বেসের একটা অ্যাপ্লিকেশন। আপনি একে একটা ইউনিট হিসেবে বিল্ড, টেস্ট ও ডিপ্লয় করেন। LMS-এর সব কাজ ভেতরেই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "1 deploy unit", bn: "১টা ডিপ্লয় ইউনিট (1)" } }],
    },
    {
      title: { en: "Modules with borders", bn: "সীমানাসহ মডিউল" },
      body: {
        en: "A modular monolith is still one unit. Inside, the code is split into modules that talk through a clear interface. Still 1 unit and 0 network calls.",
        bn: "মডিউলার মনোলিথ এখনো একটাই ইউনিট। ভেতরে কোড মডিউলে ভাগ করা, যারা স্পষ্ট ইন্টারফেস দিয়ে কথা বলে। এখনো ১টা ইউনিট, নেটওয়ার্ক কল 0।",
      },
      changed: [{ kind: "add", text: { en: "Four modules, clear borders", bn: "চারটা মডিউল, স্পষ্ট সীমানা" } }],
    },
    {
      title: { en: "Notification moves out", bn: "নোটিফিকেশন বাইরে যায়" },
      body: {
        en: "Email and SMS work runs in the background, so it moves out first. Now there are 2 deploy units, and a checkout makes 1 network call (example numbers).",
        bn: "ইমেইল ও SMS-এর কাজ ব্যাকগ্রাউন্ডে চলে, তাই সেটা প্রথমে বাইরে যায়। এখন ২টা ডিপ্লয় ইউনিট, আর একটা চেকআউটে ১টা নেটওয়ার্ক কল (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Notification service", bn: "নোটিফিকেশন সার্ভিস" } }, { kind: "change", text: { en: "Units 1 → 2", bn: "ইউনিট 1 → 2" } }],
    },
    {
      title: { en: "Payment moves out", bn: "পেমেন্ট বাইরে যায়" },
      body: {
        en: "Payment must be very reliable and very secure, so it gets its own service and its own data. Now 3 units and 2 network calls in a checkout (example numbers).",
        bn: "পেমেন্টকে খুব নির্ভরযোগ্য ও নিরাপদ হতে হয়, তাই সে পায় নিজের সার্ভিস ও নিজের ডেটা। এখন ৩টা ইউনিট, চেকআউটে ২টা নেটওয়ার্ক কল (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Payment service, own database", bn: "পেমেন্ট সার্ভিস, নিজস্ব ডেটাবেস" } }, { kind: "change", text: { en: "Units 2 → 3", bn: "ইউনিট 2 → 3" } }],
    },
    {
      title: { en: "Course and user stay", bn: "কোর্স ও ইউজার থাকে" },
      body: {
        en: "The course catalog and the student profile stay in the modular monolith. This is the Strangler Fig way: you replace one piece of the old system at a time.",
        bn: "কোর্স ক্যাটালগ আর স্টুডেন্ট প্রোফাইল মডিউলার মনোলিথেই থাকে। এটাই Strangler Fig পদ্ধতি: পুরোনো সিস্টেমের একটা একটা করে অংশ বদলানো হয়।",
      },
      changed: [{ kind: "add", text: { en: "Strangler Fig: one piece at a time", bn: "Strangler Fig: একটা একটা করে" } }],
    },
    {
      title: { en: "Payment ok, enroll fails", bn: "পেমেন্ট ঠিক, এনরোল ব্যর্থ" },
      body: {
        en: "Payment worked, then enrollment failed. Across services there is no single ACID transaction, so a saga runs an undo step. Slide to one app and one transaction rolls back.",
        bn: "পেমেন্ট হয়েছে, তারপর এনরোল ব্যর্থ। সার্ভিসের মধ্যে একটা ACID transaction থাকে না, তাই saga একটা আনডু ধাপ চালায়। একটা অ্যাপে স্লাইড করলে একটাই transaction রোলব্যাক হয়।",
      },
      changed: [{ kind: "add", text: { en: "Undo payment (saga)", bn: "পেমেন্ট আনডু (saga)" } }, { kind: "add", text: { en: "Undo steps chip", bn: "আনডু ধাপ চিপ" } }],
    },
    {
      title: { en: "The shared database trap", bn: "শেয়ার্ড ডেটাবেসের ফাঁদ" },
      body: {
        en: "If the services share one database, the shared schemas couple them together. It is called microservices, but a change in one can break the others.",
        bn: "সার্ভিসগুলো একটা ডেটাবেস শেয়ার করলে শেয়ার্ড স্কিমা তাদের একসাথে বেঁধে ফেলে। নাম মাইক্রোসার্ভিস, কিন্তু একটার পরিবর্তন অন্যগুলো ভেঙে দিতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "One shared database", bn: "একটা শেয়ার্ড ডেটাবেস" } }, { kind: "add", text: { en: "Services are coupled", bn: "সার্ভিসগুলো একে অপরে বাঁধা" } }],
    },
  ],
  learn: [
    { text: { en: "What a deploy unit is", bn: "ডিপ্লয় ইউনিট কী" }, step: 0 },
    { text: { en: "How modules differ from services", bn: "মডিউল আর সার্ভিসের তফাত" }, step: 1 },
    { text: { en: "Why each split adds a network call", bn: "প্রতিটা ভাগে কেন নেটওয়ার্ক কল বাড়ে" }, step: 3 },
    { text: { en: "Why a saga needs an undo step", bn: "saga-র কেন আনডু ধাপ লাগে" }, step: 5 },
    { text: { en: "Why a shared database couples services", bn: "শেয়ার্ড ডেটাবেস কেন সার্ভিস বাঁধে" }, step: 6 },
  ],
  recap: {
    en: "Each split out adds a deploy unit, a network call, and something to monitor. Payment in its own service needs an undo step. The call and unit counts here are example numbers.",
    bn: "প্রতিটা ভাগে একটা ডিপ্লয় ইউনিট, একটা নেটওয়ার্ক কল আর নজরে রাখার একটা জিনিস বাড়ে। পেমেন্ট আলাদা সার্ভিস হলে আনডু ধাপ লাগে। এখানের সংখ্যাগুলো নমুনা।",
  },
};

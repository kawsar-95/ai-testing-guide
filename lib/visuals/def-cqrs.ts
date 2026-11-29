import type { VisualDef } from "./defs.ts";

/** The text of the CQRS visual. The delay and read times are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "cqrs",
  title: { en: "Commands and queries apart", bn: "কমান্ড আর কুয়েরি আলাদা" },
  promise: {
    en: "Send a write, then read before the read store catches up.",
    bn: "একটা লেখা (write) পাঠান, তারপর রিড স্টোর ধরে ফেলার আগেই পড়ুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One model for both", bn: "দুই কাজে একটা মডেল" },
      body: {
        en: "A common design uses one model and one store for reads and for writes. It fits simple CRUD work. As the app grows, it can cause lock contention.",
        bn: "সাধারণ ডিজাইনে রিড আর রাইট দুটোর জন্য একটা মডেল ও একটা স্টোর থাকে। সহজ CRUD কাজে এটা ঠিক। অ্যাপ বড় হলে লক কনটেনশন (lock contention) হতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "One model, one store", bn: "একটা মডেল, একটা স্টোর" } }],
    },
    {
      title: { en: "Split the models", bn: "মডেল ভাগ করুন" },
      body: {
        en: "CQRS splits the reads and the writes into separate models. A command updates data and goes to the write model. A query gets data and goes to the read model.",
        bn: "CQRS রিড আর রাইটকে আলাদা মডেলে ভাগ করে। কমান্ড ডেটা আপডেট করে, সেটা রাইট মডেলে যায়। কুয়েরি ডেটা আনে, সেটা রিড মডেলে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Write model and read model", bn: "রাইট মডেল ও রিড মডেল" } }, { kind: "change", text: { en: "Still one database", bn: "ডেটাবেস এখনও একটা" } }],
    },
    {
      title: { en: "Split the stores", bn: "স্টোর ভাগ করুন" },
      body: {
        en: "The second level gives each model its own store. You can scale each one to its load. Now the two stores must stay in sync.",
        bn: "দ্বিতীয় স্তরে প্রতিটি মডেলের নিজের স্টোর থাকে। প্রতিটিকে তার লোড অনুযায়ী স্কেল করা যায়। এবার স্টোর দুটিকে সিঙ্কে রাখতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Write store and read store", bn: "রাইট স্টোর ও রিড স্টোর" } }, { kind: "change", text: { en: "Stores: 1 to 2", bn: "স্টোর: ১টা থেকে 2টা" } }],
    },
    {
      title: { en: "Send a command", bn: "একটা কমান্ড পাঠান" },
      body: {
        en: "A command names a business task: Book hotel room, not Set ReservationStatus. The write model checks validation and domain logic, then saves to the write store.",
        bn: "কমান্ড একটা বিজনেস কাজের নাম বলে: Book hotel room, Set ReservationStatus নয়। রাইট মডেল ভ্যালিডেশন ও ডোমেইন লজিক দেখে, তারপর রাইট স্টোরে সংরক্ষণ করে।",
      },
      changed: [{ kind: "add", text: { en: "Command: Book hotel room", bn: "কমান্ড: Book hotel room" } }, { kind: "change", text: { en: "Write store: free to booked", bn: "রাইট স্টোর: free থেকে booked" } }],
    },
    {
      title: { en: "Publish an event", bn: "ইভেন্ট পাবলিশ করুন" },
      body: {
        en: "After it updates its database, the write model publishes an event. The event travels to the read side. The delay is an example number: move the slider to change it.",
        bn: "ডেটাবেস আপডেটের পর রাইট মডেল একটা ইভেন্ট পাবলিশ করে। ইভেন্ট রিড দিকে যায়। দেরির সংখ্যাটা নমুনা: স্লাইডার (slider) সরিয়ে বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Event on its way", bn: "ইভেন্ট পথে" } }, { kind: "add", text: { en: "Delay: example numbers", bn: "দেরি: নমুনা সংখ্যা" } }],
    },
    {
      title: { en: "Refresh the view", bn: "ভিউ রিফ্রেশ করুন" },
      body: {
        en: "The read model uses the event to refresh its data. The read store can have its own schema, such as a materialized view that avoids complex joins.",
        bn: "রিড মডেল ইভেন্ট দিয়ে তার ডেটা রিফ্রেশ করে। রিড স্টোরের নিজের স্কিমা থাকতে পারে, যেমন ম্যাটেরিয়ালাইজড ভিউ (materialized view), যা জটিল জয়েন এড়ায়।",
      },
      changed: [{ kind: "change", text: { en: "Read store: free to booked", bn: "রিড স্টোর: free থেকে booked" } }],
    },
    {
      title: { en: "Read too early", bn: "খুব আগে পড়া" },
      body: {
        en: "A query returns a DTO. With separate stores, a reader can get stale data until the event arrives. Here the read comes 800 ms after the write (example numbers). Move the slider.",
        bn: "কুয়েরি একটা DTO ফেরত দেয়। স্টোর আলাদা হলে ইভেন্ট আসা পর্যন্ত রিডার পুরোনো ডেটা (stale data) পেতে পারে। এখানে রিড হয় রাইটের 800 ms পরে (নমুনা সংখ্যা)। স্লাইডার সরান।",
      },
      changed: [{ kind: "add", text: { en: "Read at 800 ms: old or new", bn: "800 ms-এ রিড: পুরোনো বা নতুন" } }, { kind: "change", text: { en: "Stale if the delay is longer", bn: "দেরি বেশি হলে পুরোনো ডেটা" } }],
    },
    {
      title: { en: "Duplicate event", bn: "ডুপ্লিকেট ইভেন্ট" },
      body: {
        en: "The database and the broker cannot share one transaction, so a message can arrive twice. An idempotent consumer on the read side makes a duplicate do no harm.",
        bn: "ডেটাবেস আর ব্রোকার একটা ট্রানজেকশনে থাকে না, তাই মেসেজ দুইবার আসতে পারে। রিড দিকের আইডেম্পোটেন্ট (idempotent) কনজিউমার ডুপ্লিকেটকে নিরীহ করে।",
      },
      changed: [{ kind: "add", text: { en: "Same event twice, applied once", bn: "একই ইভেন্ট দুইবার, প্রয়োগ একবার" } }],
    },
  ],
  learn: [
    { text: { en: "What a command and a query are", bn: "কমান্ড আর কুয়েরি কী" }, step: 1 },
    { text: { en: "One store or two: the two levels", bn: "একটা বা দুটো স্টোর: দুই স্তর" }, step: 2 },
    { text: { en: "How an event keeps the stores in sync", bn: "ইভেন্ট কীভাবে স্টোর সিঙ্কে রাখে" }, step: 5 },
    { text: { en: "Why a read can be stale", bn: "রিড কেন পুরোনো হতে পারে" }, step: 6 },
    { text: { en: "Why the consumer must be idempotent", bn: "কনজিউমার কেন idempotent হবে" }, step: 7 },
  ],
  recap: {
    en: "CQRS splits commands from queries. With two stores, an event refreshes the read store, so a read right after a write can be stale. The delay numbers are examples.",
    bn: "CQRS কমান্ড আর কুয়েরি আলাদা করে। দুটো স্টোর থাকলে ইভেন্ট রিড স্টোর রিফ্রেশ করে, তাই রাইটের ঠিক পরের রিড পুরোনো হতে পারে। দেরির সংখ্যাগুলো নমুনা।",
  },
};

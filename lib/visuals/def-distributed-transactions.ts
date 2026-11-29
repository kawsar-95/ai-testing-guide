import type { VisualDef } from "./defs.ts";

/** The text of the distributed-transactions visual. Store names and the failing step are example numbers. */
export const DEF: VisualDef = {
  id: "distributed-transactions",
  title: { en: "Two-phase commit versus saga", bn: "Two-phase commit বনাম saga" },
  promise: {
    en: "Make one step fail and see 2PC roll back while a saga compensates.",
    bn: "একটা ধাপ ব্যর্থ করান আর দেখুন 2PC রোলব্যাক করে, আর saga আন্ডু করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One action, three stores", bn: "একটা কাজ, তিনটা স্টোর" },
      body: {
        en: "One business action changes three databases: order, payment and stock. Each belongs to its own service. Example numbers: the page's own example has only order and payment.",
        bn: "একটা বিজনেস অ্যাকশন তিনটা ডেটাবেস বদলায়: অর্ডার, পেমেন্ট ও স্টক। প্রতিটা নিজের সার্ভিসের। উদাহরণ সংখ্যা: পেজের নিজের উদাহরণে শুধু অর্ডার ও পেমেন্ট আছে।",
      },
      changed: [{ kind: "add", text: { en: "Three stores, one action", bn: "তিনটা স্টোর, একটা কাজ" } }],
    },
    {
      title: { en: "2PC: prepare", bn: "2PC: প্রিপেয়ার" },
      body: {
        en: "The external transaction manager runs PREPARE TRANSACTION on each database. Prepared stores keep their locks. One store cannot prepare. (max_prepared_transactions is 0 by default.)",
        bn: "এক্সটারনাল ট্রানজেকশন ম্যানেজার প্রতিটা ডেটাবেসে PREPARE TRANSACTION চালায়। প্রিপেয়ার করা স্টোর লক ধরে রাখে। একটা স্টোর প্রিপেয়ার করতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Prepared stores hold locks", bn: "প্রিপেয়ার করা স্টোরে লক" } }, { kind: "add", text: { en: "One store says no", bn: "একটা স্টোর না বলে" } }],
    },
    {
      title: { en: "2PC: roll back all", bn: "2PC: সব রোলব্যাক" },
      body: {
        en: "Not all stores are prepared, so the manager runs ROLLBACK PREPARED on each store that prepared. Nothing stays half done, and the locks are released.",
        bn: "সব স্টোর প্রিপেয়ার হয়নি, তাই ম্যানেজার যে স্টোরগুলো প্রিপেয়ার করেছিল সেগুলোতে ROLLBACK PREPARED চালায়। কিছুই আধখেঁচড়া থাকে না, আর লক ছেড়ে দেওয়া হয়।",
      },
      changed: [{ kind: "change", text: { en: "All rolled back together", bn: "সব একসঙ্গে রোলব্যাক" } }, { kind: "change", text: { en: "Locks released", bn: "লক ছাড়া হলো" } }],
    },
    {
      title: { en: "Break it: manager dies", bn: "ভাঙুন: ম্যানেজার বন্ধ" },
      body: {
        en: "Replay it, but the manager stops after the prepare. A prepared transaction keeps its locks until someone ends it. Left long, it blocks VACUUM. Look in pg_prepared_xacts.",
        bn: "আবার চালান, কিন্তু প্রিপেয়ারের পর ম্যানেজার থেমে যায়। কেউ শেষ না করা পর্যন্ত প্রিপেয়ার করা ট্রানজেকশন লক ধরে রাখে। বেশিক্ষণ থাকলে VACUUM-এ বাধা। দেখুন pg_prepared_xacts।",
      },
      changed: [{ kind: "change", text: { en: "Locks stay, no manager", bn: "লক থেকে যায়, ম্যানেজার নেই" } }],
    },
    {
      title: { en: "Saga: local commits", bn: "Saga: লোকাল কমিট" },
      body: {
        en: "A saga has no manager and no shared lock. Each service commits its own local transaction, then starts the next step with an event or a message.",
        bn: "Saga-তে ম্যানেজার নেই, ভাগ করা লকও নেই। প্রতিটা সার্ভিস নিজের লোকাল ট্রানজেকশন কমিট করে, তারপর ইভেন্ট বা মেসেজ দিয়ে পরের ধাপ শুরু করে।",
      },
      changed: [{ kind: "add", text: { en: "Early steps are committed", bn: "আগের ধাপ কমিট হয়ে গেছে" } }, { kind: "change", text: { en: "No locks held", bn: "কোনো লক ধরা নেই" } }],
    },
    {
      title: { en: "A step fails", bn: "একটা ধাপ ব্যর্থ" },
      body: {
        en: "The chosen store rejects its step. The earlier steps are already committed, and other users could see them. Between the steps, the data can be inconsistent.",
        bn: "বেছে নেওয়া স্টোর তার ধাপ প্রত্যাখ্যান করে। আগের ধাপগুলো আগেই কমিট হয়ে গেছে, অন্য ব্যবহারকারী সেগুলো দেখতে পারে। ধাপের মাঝে ডেটা অসঙ্গত থাকতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Failed step: rejected", bn: "ব্যর্থ ধাপ: প্রত্যাখ্যাত" } }],
    },
    {
      title: { en: "Compensate backwards", bn: "পেছনে আন্ডু করুন" },
      body: {
        en: "The saga runs a compensating transaction for each committed step, newest first. It is application specific, not a plain rollback. A compensating step can also fail.",
        bn: "Saga প্রতিটা কমিট হওয়া ধাপের জন্য compensating transaction চালায়, নতুনটা আগে। এটা অ্যাপ্লিকেশন-নির্দিষ্ট, সাধারণ রোলব্যাক নয়। একটা compensating ধাপও ব্যর্থ হতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Compensations = steps before failure", bn: "আন্ডু = ব্যর্থতার আগের ধাপ" } }],
    },
  ],
  learn: [
    { text: { en: "How 2PC prepares, then commits or rolls back", bn: "2PC কীভাবে প্রিপেয়ার করে, তারপর কমিট বা রোলব্যাক" }, step: 2 },
    { text: { en: "Why a prepared transaction keeps locks", bn: "প্রিপেয়ার করা ট্রানজেকশন কেন লক ধরে রাখে" }, step: 3 },
    { text: { en: "How a saga commits step by step", bn: "Saga কীভাবে ধাপে ধাপে কমিট করে" }, step: 4 },
    { text: { en: "What a compensating transaction undoes", bn: "compensating transaction কী আন্ডু করে" }, step: 6 },
  ],
  recap: {
    en: "2PC leaves nothing half done but holds locks while stores are prepared. A saga holds no shared lock, but it commits early and must undo each earlier step. The store count and failing step are example numbers.",
    bn: "2PC কিছুই আধখেঁচড়া রাখে না, কিন্তু স্টোর প্রিপেয়ার থাকা পর্যন্ত লক ধরে রাখে। Saga ভাগ করা লক ধরে না, কিন্তু আগেই কমিট করে আর আগের প্রতিটা ধাপ আন্ডু করতে হয়। স্টোরের সংখ্যা ও ব্যর্থ ধাপ উদাহরণ সংখ্যা।",
  },
};

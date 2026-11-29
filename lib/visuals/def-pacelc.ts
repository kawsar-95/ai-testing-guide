import type { VisualDef } from "./defs.ts";

/** The text of the PACELC visual. The times in it are example numbers. */
export const DEF: VisualDef = {
  id: "pacelc",
  title: { en: "Latency or consistency, with nothing broken", bn: "কিছু না ভাঙলেও ল্যাটেন্সি বনাম কনসিসটেন্সি" },
  promise: {
    en: "Slide R and W across the replicas and see the write wait and stale reads trade places.",
    bn: "রিপ্লিকাগুলোর ওপর R আর W স্লাইড করুন আর দেখুন রাইটের অপেক্ষা আর পুরোনো রিড একে অন্যের জায়গা নেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One copy", bn: "একটাই কপি" },
      body: {
        en: "A system that must stay available needs more than one copy of its data. If the component with the only copy fails, that data is lost to the service.",
        bn: "যে সিস্টেমকে অ্যাভেইলেবল থাকতেই হবে, তার ডেটার একাধিক কপি লাগে। যে কম্পোনেন্টে একমাত্র কপি আছে সেটি ব্যর্থ হলে, ডেটা সার্ভিসের কাছে হারিয়ে যায়।",
      },
      changed: [
        { kind: "add", text: { en: "One server, one copy", bn: "একটা সার্ভার, একটা কপি" } },
        { kind: "add", text: { en: "Failure: data lost", bn: "ব্যর্থ হলে ডেটা হারায়" } },
      ],
    },
    {
      title: { en: "Add replicas", bn: "রিপ্লিকা যোগ করুন" },
      body: {
        en: "Three copies now, so one failure does not lose the data. But the system must decide when a write counts as done. Copy times are example numbers.",
        bn: "এখন তিনটা কপি, তাই একটা ব্যর্থতায় ডেটা হারায় না। কিন্তু সিস্টেমকে ঠিক করতে হয় কখন একটা রাইট সম্পন্ন ধরা হবে। কপির সময়গুলো নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Three replicas", bn: "তিনটা রিপ্লিকা" } },
        { kind: "add", text: { en: "Copy times (example numbers)", bn: "কপির সময় (নমুনা সংখ্যা)" } },
      ],
    },
    {
      title: { en: "Wait for all", bn: "সবার জন্য অপেক্ষা" },
      body: {
        en: "Synchronous: the master waits until the replicas have the update. They stay consistent, but each write waits for the slowest one: 40 ms here (example numbers).",
        bn: "সিঙ্ক্রোনাস রিপ্লিকেশন: মাস্টার অপেক্ষা করে, যতক্ষণ না রিপ্লিকাগুলো আপডেট পায়। তারা কনসিসটেন্ট থাকে, কিন্তু প্রতিটি রাইট সবচেয়ে ধীরটার জন্য অপেক্ষা করে। এখানে তা 40 ms (নমুনা সংখ্যা)।",
      },
      changed: [
        { kind: "change", text: { en: "Write wait: 40 ms", bn: "রাইটের অপেক্ষা: 40 ms" } },
        { kind: "add", text: { en: "Every replica has the update", bn: "সব রিপ্লিকা আপডেট পেয়েছে" } },
      ],
    },
    {
      title: { en: "Reply early", bn: "আগে উত্তর দিন" },
      body: {
        en: "Asynchronous: the update counts as done before it is copied. The write is fast. But reads can go to any node and return old data while updates spread.",
        bn: "অ্যাসিঙ্ক্রোনাস রিপ্লিকেশন: কপি হওয়ার আগেই আপডেট সম্পন্ন ধরা হয়। রাইট দ্রুত। কিন্তু রিড যেকোনো নোডে যেতে পারে এবং আপডেট ছড়ানোর সময় পুরোনো ডেটা ফেরত দিতে পারে।",
      },
      changed: [
        { kind: "change", text: { en: "Write wait: 5 ms", bn: "রাইটের অপেক্ষা: 5 ms" } },
        { kind: "change", text: { en: "Read: stale possible", bn: "রিড: পুরোনো হতে পারে" } },
      ],
    },
    {
      title: { en: "Quorum: R plus W", bn: "কোরাম: R আর W" },
      body: {
        en: "A middle way. Out of N replicas, W nodes take part in a write and R nodes in a read. If R + W is more than N, consistency can be kept. Slide R and W.",
        bn: "একটা মাঝামাঝি উপায়। N টা রিপ্লিকার মধ্যে W টা নোড রাইটে আর R টা নোড রিডে অংশ নেয়। R + W যদি N-এর চেয়ে বেশি হয়, কনসিসটেন্সি রাখা যায়। R আর W স্লাইড করুন।",
      },
      changed: [
        { kind: "add", text: { en: "Sliders for W and R", bn: "W আর R-এর স্লাইডার" } },
        { kind: "change", text: { en: "Start: W 2, R 2, so 4 > 3", bn: "শুরু: W 2, R 2, তাই 4 > 3" } },
      ],
    },
    {
      title: { en: "R + W equals N", bn: "R + W সমান N" },
      body: {
        en: "If R + W is N or less, inconsistent reads are possible. Here W is 2 and R is 1: 3 is not more than N = 3, so a read can hit a replica with the old value.",
        bn: "R + W যদি N বা তার কম হয়, ইনকনসিসটেন্ট রিড সম্ভব। এখানে W 2 আর R 1: 3 সংখ্যাটা N = 3-এর চেয়ে বেশি নয়, তাই একটা রিড পুরোনো মানের রিপ্লিকায় পড়তে পারে।",
      },
      changed: [
        { kind: "change", text: { en: "R + W = 3 = N", bn: "যোগফল R + W = 3 = N" } },
        { kind: "change", text: { en: "A read hits an old copy", bn: "রিড পুরোনো কপিতে পড়ে" } },
      ],
    },
    {
      title: { en: "Over a wide area", bn: "ওয়াইড এরিয়াতে" },
      body: {
        en: "Over a wide area network a system cannot avoid the trade-off. Replica 3 is now far away (example: 120 ms). Slide W to 3 and the write waits for it.",
        bn: "ওয়াইড এরিয়া নেটওয়ার্কে সিস্টেম ট্রেড-অফ এড়াতে পারে না। রিপ্লিকা 3 এখন অনেক দূরে (নমুনা: 120 ms)। W 3 করুন, রাইট তার জন্য অপেক্ষা করবে।",
      },
      changed: [
        { kind: "change", text: { en: "Replica 3 link: 120 ms", bn: "রিপ্লিকা 3-এর লিংক: 120 ms" } },
        { kind: "add", text: { en: "Wide area network", bn: "ওয়াইড এরিয়া নেটওয়ার্ক" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why copies force a choice", bn: "কপি কেন একটা বাছাই বাধ্য করে" }, step: 1 },
    { text: { en: "Wait for all, or reply early", bn: "সবার জন্য অপেক্ষা, নাকি আগে উত্তর" }, step: 3 },
    { text: { en: "R + W more than N keeps reads fresh", bn: "R + W, N-এর চেয়ে বেশি হলে রিড সর্বশেষ থাকে" }, step: 4 },
    { text: { en: "Why a wide area makes writes slow", bn: "ওয়াইড এরিয়াতে রাইট কেন ধীর" }, step: 6 },
  ],
  recap: {
    en: "With copies, a write must wait for slow replicas or reply early and risk stale reads. If R + W is more than N, reads see the latest write. The times are example numbers.",
    bn: "কপি থাকলে রাইটকে হয় ধীর রিপ্লিকার জন্য অপেক্ষা করতে হয়, নয়তো আগে উত্তর দিয়ে পুরোনো রিডের ঝুঁকি নিতে হয়। R + W, N-এর চেয়ে বেশি হলে রিড সর্বশেষ রাইট দেখে। সময়গুলো নমুনা সংখ্যা।",
  },
};

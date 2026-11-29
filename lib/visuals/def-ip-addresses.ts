import type { VisualDef } from "./defs.ts";

/** The text of the IP addresses visual. The TTL numbers and the loop are example numbers. */
export const DEF: VisualDef = {
  id: "ip-addresses",
  title: { en: "A packet counts down its TTL", bn: "একটা প্যাকেট তার TTL গুনে নামে" },
  promise: {
    en: "Send a packet across three routers and watch the TTL drop. Lower the start value and see where it dies.",
    bn: "তিনটা রাউটারের ভেতর দিয়ে একটা প্যাকেট পাঠান আর TTL কমতে দেখুন। শুরুর মান কমান আর দেখুন সে কোথায় মরে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Sender sets the TTL", bn: "সেন্ডার TTL ঠিক করে" },
      body: {
        en: "The test runner at 10.0.1.15 sends a packet to 203.0.113.20. The sender sets the TTL. Here it is 64 (example numbers). Use the slider to change it.",
        bn: "10.0.1.15-এর টেস্ট রানার 203.0.113.20-তে একটা প্যাকেট পাঠায়। TTL ঠিক করে সেন্ডার। এখানে তা 64 (নমুনা সংখ্যা)। স্লাইডার দিয়ে বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Packet with a start TTL", bn: "শুরুর TTL-সহ প্যাকেট" } }],
    },
    {
      title: { en: "Router 1 lowers it", bn: "রাউটার 1 কমায়" },
      body: {
        en: "Each router that forwards a packet lowers the counter in the header. After router 1 the TTL is one less.",
        bn: "যে রাউটার প্যাকেট ফরওয়ার্ড করে, সে হেডারের কাউন্টার কমায়। রাউটার 1-এর পর TTL এক কম।",
      },
      changed: [{ kind: "change", text: { en: "TTL: start minus 1", bn: "TTL: শুরুর মান বিয়োগ 1" } }],
    },
    {
      title: { en: "Router 2 lowers it", bn: "রাউটার 2 কমায়" },
      body: {
        en: "Router 2 forwards the packet and lowers the TTL again. The packet carries the new number to the next router.",
        bn: "রাউটার 2 প্যাকেট ফরওয়ার্ড করে আর আবার TTL কমায়। প্যাকেট নতুন সংখ্যাটা পরের রাউটারে নিয়ে যায়।",
      },
      changed: [{ kind: "change", text: { en: "TTL: start minus 2", bn: "TTL: শুরুর মান বিয়োগ 2" } }],
    },
    {
      title: { en: "Router 3 lowers it", bn: "রাউটার 3 কমায়" },
      body: {
        en: "Router 3 lowers the TTL. With start 64 the page's example numbers are 63, 62, 61. A packet is destroyed when the TTL reaches zero.",
        bn: "রাউটার 3 TTL কমায়। শুরু 64 হলে পেজের নমুনা সংখ্যা 63, 62, 61। TTL শূন্য হলে প্যাকেট নষ্ট করে দেওয়া হয়।",
      },
      changed: [{ kind: "change", text: { en: "TTL: start minus 3", bn: "TTL: শুরুর মান বিয়োগ 3" } }],
    },
    {
      title: { en: "Packet arrives", bn: "প্যাকেট পৌঁছায়" },
      body: {
        en: "With a start TTL above 3 the packet reaches the web server. With a smaller one it was destroyed at a router on the way. Try 2 on the slider.",
        bn: "শুরুর TTL 3-এর বেশি হলে প্যাকেট ওয়েব সার্ভারে পৌঁছায়। কম হলে পথে একটা রাউটারে তা নষ্ট হয়। স্লাইডারে 2 দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Delivered, or dropped early", bn: "পৌঁছাল, বা আগেই বাতিল" } }],
    },
    {
      title: { en: "A lost packet", bn: "হারিয়ে যাওয়া প্যাকেট" },
      body: {
        en: "Now a packet that is lost goes round between router 2 and router 3 (an example loop). Each pass lowers the TTL, so the counter keeps going down.",
        bn: "এবার একটা হারিয়ে যাওয়া প্যাকেট রাউটার 2 আর রাউটার 3-এর মধ্যে ঘুরছে (নমুনা লুপ)। প্রতিবার TTL কমে, তাই কাউন্টার নামতেই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Loop: router 2 and 3", bn: "লুপ: রাউটার 2 ও 3" } }],
    },
    {
      title: { en: "TTL hits zero", bn: "TTL শূন্য হয়" },
      body: {
        en: "At zero the router destroys the packet. The counter stops a lost packet from travelling forever. A smaller start TTL ends it sooner.",
        bn: "শূন্য হলে রাউটার প্যাকেট নষ্ট করে দেয়। কাউন্টার একটা হারিয়ে যাওয়া প্যাকেটকে চিরকাল ঘুরতে দেয় না। শুরুর TTL ছোট হলে তা আগে শেষ হয়।",
      },
      changed: [{ kind: "change", text: { en: "TTL 0: packet dropped", bn: "TTL 0: প্যাকেট বাতিল" } }],
    },
  ],
  learn: [
    { text: { en: "Each router lowers the TTL", bn: "প্রতিটা রাউটার TTL কমায়" }, step: 1 },
    { text: { en: "The sender sets the start TTL", bn: "শুরুর TTL ঠিক করে সেন্ডার" }, step: 0 },
    { text: { en: "A small TTL can die on the way", bn: "ছোট TTL পথেই মরতে পারে" }, step: 4 },
    { text: { en: "Why a lost packet cannot loop forever", bn: "হারানো প্যাকেট কেন চিরকাল ঘোরে না" }, step: 6 },
  ],
  recap: {
    en: "Each router lowers the TTL, and a packet is destroyed at zero. A small TTL dies on the way, and a loop cannot run forever. The numbers are examples.",
    bn: "প্রতিটা রাউটার TTL কমায়, আর শূন্যে প্যাকেট নষ্ট হয়। ছোট TTL পথেই মরে, আর লুপ চিরকাল চলতে পারে না। সংখ্যাগুলো নমুনা।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the Inference Economics visual. */
export const DEF: VisualDef = {
  id: "inference-economics",
  title: { en: "One night of triage, priced", bn: "এক রাতের triage, দাম ধরে" },
  promise: {
    en: "Stack caching and batch discounts on 200 calls and watch the bill shrink. Then stretch the gap and watch it grow.",
    bn: "200টা call-এ ক্যাশ আর batch ছাড় একসাথে দিন, বিল কমতে দেখুন। তারপর ফাঁক বাড়ান, বিল বাড়তে দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Price one call", bn: "একটা call-এর দাম" },
      body: {
        en: "Each call sends a 20,000-token prefix and a 3,000-token log, and gets 1,000 tokens back. Input costs $2 and output $10 per MTok, so one call costs $0.056. Example night, list prices of 2026-10-28.",
        bn: "প্রতিটা call পাঠায় 20,000 token-এর prefix আর 3,000 token-এর log, ফেরত পায় 1,000 token। input প্রতি MTok $2, output $10, তাই একটা call $0.056।",
      },
      changed: [{ kind: "add", text: { en: "One call: $0.056", bn: "একটা call: $0.056" } }],
    },
    {
      title: { en: "200 calls, no cache", bn: "200 call, ক্যাশ ছাড়া" },
      body: {
        en: "One night has 200 failing tests, so 200 calls. Every call pays full price for the same prefix. The night costs 200 × $0.056 = $11.20.",
        bn: "এক রাতে 200টা ফেল করা টেস্ট, তাই 200টা call। প্রতিটা call একই prefix-এর পুরো দাম দেয়। রাতের খরচ 200 × $0.056 = $11.20।",
      },
      changed: [{ kind: "change", text: { en: "Night: $11.20", bn: "রাত: $11.20" } }],
    },
    {
      title: { en: "Batch only", bn: "শুধু batch" },
      body: {
        en: "A batch API takes 50% off input and output. The same 200 calls cost $5.60. The price is time: results can take up to 24 hours.",
        bn: "Batch API input আর output-এ 50% ছাড় দেয়। একই 200 call-এ $5.60। দাম দিতে হয় সময়ে: ফল আসতে 24 ঘণ্টা পর্যন্ত লাগতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Batch: half price", bn: "Batch: অর্ধেক দাম" } }, { kind: "change", text: { en: "Night: $5.60", bn: "রাত: $5.60" } }],
    },
    {
      title: { en: "Call 1 writes the cache", bn: "call 1 ক্যাশে লেখে" },
      body: {
        en: "The first call stores the prefix. A cache write costs $2.50 per MTok, more than plain input. So call 1 costs $0.066, dearer than $0.056.",
        bn: "প্রথম call prefix জমা রাখে। ক্যাশে লেখা প্রতি MTok $2.50, সাধারণ input-এর চেয়ে বেশি। তাই call 1 লাগে $0.066, $0.056-এর চেয়ে দামি।",
      },
      changed: [{ kind: "add", text: { en: "Cache write: $0.066", bn: "ক্যাশে লেখা: $0.066" } }],
    },
    {
      title: { en: "Calls 2-200 read it", bn: "call 2-200 পড়ে" },
      body: {
        en: "Later calls start with the same prefix and read the cache at $0.10 per MTok. Each costs $0.018. The night costs $0.066 + 199 × $0.018 = $3.648.",
        bn: "পরের call-গুলো একই prefix দিয়ে শুরু হয়, ক্যাশ থেকে প্রতি MTok $0.10-এ পড়ে। প্রতিটা $0.018। রাত: $0.066 + 199 × $0.018 = $3.648।",
      },
      changed: [{ kind: "add", text: { en: "Cache read: $0.018", bn: "ক্যাশ পড়া: $0.018" } }, { kind: "change", text: { en: "Night: $3.648", bn: "রাত: $3.648" } }],
    },
    {
      title: { en: "Stack both levers", bn: "দুটো উপায় একসাথে" },
      body: {
        en: "On the Claude API the cache price stacks with the batch discount. Half of $3.648 is $1.824 (example arithmetic). The night is about a sixth of $11.20.",
        bn: "Claude API-তে ক্যাশের দাম আর batch ছাড় একসাথে পাওয়া যায়। $3.648-এর অর্ধেক $1.824 (উদাহরণের হিসাব)। রাতের খরচ $11.20-এর প্রায় ছয় ভাগের এক ভাগ।",
      },
      changed: [{ kind: "add", text: { en: "Cache + batch: $1.824", bn: "ক্যাশ + batch: $1.824" } }],
    },
    {
      title: { en: "Stretch the gap", bn: "ফাঁক বাড়ান" },
      body: {
        en: "The cache lives 5 minutes and each use refreshes it. Use the slider for the gap between calls. At 5 minutes or less every call reads. Drag it past 5 and watch.",
        bn: "ক্যাশ 5 মিনিট থাকে, প্রতিবার ব্যবহারে নতুন করে শুরু হয়। স্লাইডার (slider) দিয়ে call-এর মাঝের ফাঁক ঠিক করুন। 5 মিনিট বা কমে প্রতিটা call পড়ে। 5-এর বেশি করে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Gap slider, 1-10 min", bn: "ফাঁকের স্লাইডার, 1-10 min" } }],
    },
    {
      title: { en: "Cache expires", bn: "ক্যাশ শেষ হয়" },
      body: {
        en: "With a 6-minute gap every call finds the cache gone and pays the write price again: 200 × $0.066 = $13.20. That is dearer than no cache at all (example arithmetic).",
        bn: "6 মিনিটের ফাঁকে প্রতিটা call দেখে ক্যাশ নেই, আবার লেখার দাম দেয়: 200 × $0.066 = $13.20। ক্যাশ ছাড়া $11.20-এর চেয়েও বেশি (উদাহরণের হিসাব)।",
      },
      changed: [{ kind: "change", text: { en: "6 min gap: $13.20", bn: "6 min ফাঁক: $13.20" } }],
    },
  ],
  learn: [
    { text: { en: "How a call is priced: tokens times rate", bn: "call-এর দাম কীভাবে হয়: token গুণ রেট" }, step: 0 },
    { text: { en: "Why call 1 costs more but calls 2-200 cost less", bn: "কেন call 1 বেশি কিন্তু call 2-200 কম লাগে" }, step: 4 },
    { text: { en: "That batch and cache prices stack", bn: "batch আর ক্যাশের দাম একসাথে কমে" }, step: 5 },
    { text: { en: "Why a gap over 5 minutes loses the saving", bn: "5 মিনিটের বেশি ফাঁকে কেন সাশ্রয় হারায়" }, step: 7 },
  ],
  recap: {
    en: "Cache reads cost about a third of a plain call and batch halves the bill, but a gap over 5 minutes lets the cache expire and each call pays the write price. Night totals are on the page or example arithmetic.",
    bn: "ক্যাশ পড়া সাধারণ call-এর প্রায় এক-তৃতীয়াংশ, batch বিল অর্ধেক করে। কিন্তু 5 মিনিটের বেশি ফাঁকে ক্যাশ শেষ হয়, আর প্রতিটা call লেখার দাম দেয়।",
  },
};

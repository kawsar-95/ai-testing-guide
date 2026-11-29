import type { VisualDef } from "./defs.ts";

/** The text of the N-tier visual. The 20 ms a hop is an example number, not from the page. */
export const DEF: VisualDef = {
  id: "n-tier",
  title: { en: "A request through the tiers", bn: "টায়ারগুলোর ভেতর দিয়ে একটা অনুরোধ" },
  promise: {
    en: "Send a request down the web, middle and data tiers, then switch from strict to relaxed.",
    bn: "ওয়েব, মিডল ও ডেটা টায়ার দিয়ে একটা অনুরোধ পাঠান, তারপর strict থেকে relaxed-এ বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Request enters web tier", bn: "অনুরোধ ওয়েব টায়ারে ঢোকে" },
      body: {
        en: "A student presses Submit. The request reaches the web tier. It shows the question page and sends the answers on.",
        bn: "একজন শিক্ষার্থী Submit চাপে। অনুরোধ ওয়েব টায়ারে পৌঁছায়। সে প্রশ্নের পাতা দেখায় এবং উত্তরগুলো এগিয়ে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Request at the web tier", bn: "ওয়েব টায়ারে অনুরোধ" } }],
    },
    {
      title: { en: "Next tier runs logic", bn: "পরের টায়ার নিয়ম চালায়" },
      body: {
        en: "Strict: the web tier passes the request to the adjacent middle tier. It checks the answers and adds up the score. Try the relaxed switch to see it skipped.",
        bn: "Strict: ওয়েব টায়ার অনুরোধ পাশের মিডল টায়ারে দেয়। সে উত্তর যাচাই করে স্কোর যোগ করে। relaxed সুইচ দিয়ে দেখুন সে বাদ পড়ে।",
      },
      changed: [
        { kind: "add", text: { en: "Middle tier: checks, scores", bn: "মিডল টায়ার: যাচাই, স্কোর" } },
        { kind: "change", text: { en: "Relaxed: middle tier skipped", bn: "Relaxed: মিডল টায়ার বাদ" } },
      ],
    },
    {
      title: { en: "Data tier stores", bn: "ডেটা টায়ার জমা রাখে" },
      body: {
        en: "The data tier stores students, questions, and results. The request has gone down through the tiers.",
        bn: "ডেটা টায়ার শিক্ষার্থী, প্রশ্ন ও ফলাফল জমা রাখে। অনুরোধ টায়ারগুলোর ভেতর দিয়ে নিচে পৌঁছেছে।",
      },
      changed: [{ kind: "add", text: { en: "Data tier: stores results", bn: "ডেটা টায়ার: ফলাফল জমা" } }],
    },
    {
      title: { en: "Answer goes back up", bn: "উত্তর উপরে ফেরে" },
      body: {
        en: "The result goes back up the same way. Strict: data, middle, web. Relaxed: data straight to web.",
        bn: "ফলাফল একই পথে উপরে ফেরে। Strict: ডেটা, মিডল, ওয়েব। Relaxed: ডেটা থেকে সোজা ওয়েব।",
      },
      changed: [{ kind: "change", text: { en: "Answer travels up", bn: "উত্তর উপরে যায়" } }],
    },
    {
      title: { en: "Skip a tier?", bn: "টায়ার বাদ দেওয়া যায়?" },
      body: {
        en: "The relaxed model lets a request skip some tiers. The strict model does not. Here the web tier calls the data tier directly. Example numbers: 20 ms a hop.",
        bn: "Relaxed মডেলে অনুরোধ কিছু টায়ার বাদ দিতে পারে। Strict মডেলে পারে না। এখানে ওয়েব টায়ার সরাসরি ডেটা টায়ারকে ডাকে। নমুনা সংখ্যা: প্রতি হপে 20 ms।",
      },
      changed: [
        { kind: "add", text: { en: "Direct web-to-data link", bn: "ওয়েব থেকে ডেটা সরাসরি লিংক" } },
        { kind: "change", text: { en: "Strict: not allowed", bn: "Strict: অনুমতি নেই" } },
      ],
    },
    {
      title: { en: "Strict costs latency", bn: "Strict-এ বাড়ে ল্যাটেন্সি" },
      body: {
        en: "Strict is one hop per tier: 2 hops, 40 ms in the example. A middle tier that only passes requests on adds latency and gives little value.",
        bn: "Strict মানে প্রতি টায়ারে একটা হপ: নমুনায় 2 হপ, 40 ms। যে মিডল টায়ার শুধু অনুরোধ পাঠিয়ে দেয়, সে ল্যাটেন্সি বাড়ায়, মূল্য দেয় সামান্য।",
      },
      changed: [{ kind: "add", text: { en: "Total: 40 ms strict", bn: "মোট: strict-এ 40 ms" } }],
    },
    {
      title: { en: "Relaxed costs couplings", bn: "Relaxed-এ বাড়ে কাপলিং" },
      body: {
        en: "Relaxed saves a hop: 1 hop, 20 ms in the example. The cost is more couplings. The web tier now knows the data tier too, so changes get harder.",
        bn: "Relaxed একটা হপ বাঁচায়: নমুনায় 1 হপ, 20 ms। খরচ হলো বেশি কাপলিং। ওয়েব টায়ার এখন ডেটা টায়ারকেও জানে, তাই পরিবর্তন কঠিন হয়।",
      },
      changed: [{ kind: "change", text: { en: "Couplings: 1 strict, 2 relaxed", bn: "কাপলিং: strict 1, relaxed 2" } }],
    },
  ],
  learn: [
    { text: { en: "Strict goes tier by tier", bn: "Strict একটা একটা টায়ার দিয়ে যায়" }, step: 1 },
    { text: { en: "Relaxed can skip a tier", bn: "Relaxed একটা টায়ার বাদ দিতে পারে" }, step: 4 },
    { text: { en: "Strict costs latency", bn: "Strict-এ ল্যাটেন্সি বাড়ে" }, step: 5 },
    { text: { en: "Relaxed costs couplings", bn: "Relaxed-এ কাপলিং বাড়ে" }, step: 6 },
  ],
  recap: {
    en: "Strict goes through every adjacent tier and costs latency. Relaxed can skip a tier and costs more couplings. The 20 ms a hop is an example number.",
    bn: "Strict প্রতিটা পাশের টায়ার দিয়ে যায় এবং ল্যাটেন্সি বাড়ায়। Relaxed টায়ার বাদ দিতে পারে, কিন্তু কাপলিং বাড়ে। প্রতি হপে 20 ms একটা নমুনা সংখ্যা।",
  },
};

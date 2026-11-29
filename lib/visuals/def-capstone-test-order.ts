import type { VisualDef } from "./defs.ts";

/** The text of the capstone test order visual. The times are example numbers; the page says its timings are illustrative. */
export const DEF: VisualDef = {
  id: "capstone-test-order",
  title: { en: "Cheap checks run first", bn: "সস্তা চেক আগে চলে" },
  promise: {
    en: "Switch the order of the suites and see how much time a broken app wastes.",
    bn: "সুইটগুলোর ক্রম বদলান আর দেখুন একটা ভাঙা অ্যাপে কত সময় নষ্ট হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Five suites, one app", bn: "পাঁচ সুইট, এক অ্যাপ" },
      body: {
        en: "The capstone app gets five suites. Each tests a different layer: correctness, security or the UI.",
        bn: "ক্যাপস্টোন অ্যাপে পাঁচটা সুইট চলে। প্রতিটা আলাদা স্তর টেস্ট করে: সঠিকতা, নিরাপত্তা বা UI।",
      },
      changed: [
        { kind: "add", text: { en: "Five suites on one app", bn: "এক অ্যাপে পাঁচ সুইট" } },
        { kind: "add", text: { en: "Three layers", bn: "তিনটা স্তর" } },
      ],
    },
    {
      title: { en: "Cost order", bn: "খরচের ক্রম" },
      body: {
        en: "The page runs them in this order: Promptfoo eval, DeepEval, Playwright, red team, Giskard. These are example numbers; the page says its timings are illustrative.",
        bn: "পেজ এই ক্রমে চালায়: Promptfoo eval, DeepEval, Playwright, red team, Giskard। সংখ্যাগুলো উদাহরণ; পেজ বলে তার সময়গুলো উদাহরণমাত্র।",
      },
      changed: [
        { kind: "add", text: { en: "Example time per suite", bn: "প্রতি সুইটের উদাহরণ সময়" } },
        { kind: "add", text: { en: "Full run: 755 s", bn: "পুরো রান: 755 s" } },
      ],
    },
    {
      title: { en: "Fast checks first", bn: "দ্রুত চেক আগে" },
      body: {
        en: "Cheap, fast checks go first: assertions take seconds, DeepEval and Playwright about a minute. An obvious break should fail here.",
        bn: "সস্তা, দ্রুত চেক আগে যায়: assertion-এ কয়েক সেকেন্ড, DeepEval আর Playwright-এ প্রায় এক মিনিট। সুস্পষ্ট ব্রেক এখানেই ব্যর্থ হওয়া উচিত।",
      },
      changed: [{ kind: "add", text: { en: "Three fast suites first", bn: "আগে তিনটা দ্রুত সুইট" } }],
    },
    {
      title: { en: "Slow scans last", bn: "ধীর স্ক্যান শেষে" },
      body: {
        en: "The red team and the Giskard scan take several minutes each. They go last, so they do not run on an app that already fails.",
        bn: "red team আর Giskard scan-এ প্রতিটায় কয়েক মিনিট লাগে। সেগুলো শেষে যায়, যাতে যে অ্যাপ আগেই ব্যর্থ তাতে চলে না।",
      },
      changed: [{ kind: "add", text: { en: "Two slow scans last", bn: "শেষে দুটো ধীর স্ক্যান" } }],
    },
    {
      title: { en: "Langfuse traces all", bn: "Langfuse সব ট্রেস করে" },
      body: {
        en: "Langfuse traces every call from the first suite on. If a late suite finds something, the trace holds the prompt, the context and the answer.",
        bn: "Langfuse প্রথম সুইট থেকে প্রতিটা কল ট্রেস করে। দেরির সুইট কিছু পেলে ট্রেসে prompt, context আর উত্তর থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Langfuse trace of each call", bn: "প্রতিটা কলের Langfuse ট্রেস" } }],
    },
    {
      title: { en: "A broken endpoint", bn: "একটা ভাঙা endpoint" },
      body: {
        en: "Now the endpoint is broken. Example assumption: only the eval assertions catch it. The run stops at the first failure. Use the switch to try the other order.",
        bn: "এবার endpoint ভাঙা। উদাহরণ ধরে নেওয়া: শুধু eval assertion এটা ধরে। প্রথম ব্যর্থতায় রান থামে। সুইচ দিয়ে অন্য ক্রম দেখুন।",
      },
      changed: [
        { kind: "change", text: { en: "The app is broken", bn: "অ্যাপ ভাঙা" } },
        { kind: "add", text: { en: "Run stops at first failure", bn: "প্রথম ব্যর্থতায় রান থামে" } },
      ],
    },
    {
      title: { en: "Same bug, other order", bn: "একই বাগ, অন্য ক্রম" },
      body: {
        en: "Cost order finds the bug at 5 s. Slow first finds it at 755 s, after four suites ran for nothing. The extra pill shows the other order.",
        bn: "খরচের ক্রমে বাগ ধরা পড়ে 5 s-এ। ধীর আগে ধরা পড়ে 755 s-এ, চারটা সুইট বৃথা চলার পর। বাড়তি পিল অন্য ক্রম দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Time of the other order", bn: "অন্য ক্রমের সময়" } }],
    },
  ],
  learn: [
    { text: { en: "Each suite tests a layer", bn: "প্রতিটা সুইট একটা স্তর টেস্ট করে" }, step: 0 },
    { text: { en: "What cost order means", bn: "খরচের ক্রম মানে কী" }, step: 2 },
    { text: { en: "Why Langfuse traces every run", bn: "Langfuse কেন প্রতিটা রান ট্রেস করে" }, step: 4 },
    { text: { en: "Why slow scans first wastes time", bn: "ধীর স্ক্যান আগে চালালে কেন সময় নষ্ট হয়" }, step: 6 },
  ],
  recap: {
    en: "Run cheap, fast checks first and stop on the first failure. A broken app then fails in seconds, not after a ten-minute scan. The times here are examples.",
    bn: "সস্তা, দ্রুত চেক আগে চালান আর প্রথম ব্যর্থতায় থামুন। তাহলে ভাঙা অ্যাপ সেকেন্ডে ব্যর্থ হয়, দশ মিনিটের স্ক্যানের পরে নয়। এখানের সময়গুলো উদাহরণ।",
  },
};

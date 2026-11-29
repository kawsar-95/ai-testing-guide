import type { VisualDef } from "./defs.ts";

/** The text of the latency visual. The 9 s split (1 + 3 + 5) and the 0.5 s first piece are example numbers. */
export const DEF: VisualDef = {
  id: "ai-latency-optimization",
  title: { en: "Where the 9 seconds go", bn: "ওই 9 সেকেন্ড কোথায় যায়" },
  promise: {
    en: "A 9-second wait shrinks with streaming, caching and parallel work. Use the switches and watch the timeline.",
    bn: "স্ট্রিমিং, ক্যাশিং আর প্যারালাল কাজে 9 সেকেন্ডের অপেক্ষা কমে। সুইচ চালিয়ে সময়রেখা দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "The 9 second wait", bn: "9 সেকেন্ডের অপেক্ষা" },
      body: {
        en: "An HR assistant sends a 6,000-token handbook and a question. The user sees a spinner for 9 seconds. Example numbers: screen 1 s, read 3 s, write 5 s, one after another.",
        bn: "একটা HR অ্যাসিস্ট্যান্ট 6,000 টোকেনের হ্যান্ডবুক আর একটা প্রশ্ন পাঠায়। ব্যবহারকারী 9 সেকেন্ড স্পিনার দেখেন। উদাহরণের সংখ্যা: স্ক্রিন 1 s, পড়া 3 s, লেখা 5 s, একটার পর একটা।",
      },
      changed: [{ kind: "add", text: { en: "Spinner for 9 s", bn: "9 s স্পিনার" } }],
    },
    {
      title: { en: "Stream the answer", bn: "উত্তর স্ট্রিম করুন" },
      body: {
        en: "With streaming, the answer comes in pieces. The user sees text early, at 4.5 s in the example numbers. The whole answer still ends at 9 s.",
        bn: "স্ট্রিমিংয়ে উত্তর টুকরো টুকরো আসে। ব্যবহারকারী আগেই লেখা দেখেন, উদাহরণের সংখ্যায় 4.5 s-এ। পুরো উত্তর তবু 9 s-এ শেষ হয়।",
      },
      changed: [{ kind: "change", text: { en: "First text at 4.5 s", bn: "প্রথম লেখা 4.5 s-এ" } }, { kind: "add", text: { en: "Spinner becomes text", bn: "স্পিনারের জায়গায় লেখা" } }],
    },
    {
      title: { en: "Cache the handbook", bn: "হ্যান্ডবুক ক্যাশ করুন" },
      body: {
        en: "The handbook is the same in every request, so it is a cached prefix. The read segment shrinks from 3 s to 1 s in the example numbers. A cache entry lives 5 minutes.",
        bn: "হ্যান্ডবুক প্রতিটা অনুরোধে একই, তাই এটা একটা ক্যাশ করা প্রিফিক্স। উদাহরণের সংখ্যায় পড়ার অংশ 3 s থেকে 1 s হয়। একটা ক্যাশ এন্ট্রি 5 মিনিট থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Cache hit: 6,000 tokens", bn: "ক্যাশ হিট: 6,000 টোকেন" } }, { kind: "change", text: { en: "Read 3 s becomes 1 s", bn: "পড়া 3 s থেকে 1 s" } }],
    },
    {
      title: { en: "Screen in parallel", bn: "স্ক্রিন একসাথে চলে" },
      body: {
        en: "The input screen and the main answer start at the same time. The 1 s screen hides behind the read, so the whole answer ends sooner. These are example numbers.",
        bn: "ইনপুট স্ক্রিন আর মূল উত্তর একসাথে শুরু হয়। 1 s-এর স্ক্রিন পড়ার পেছনে লুকিয়ে যায়, তাই পুরো উত্তর আগে শেষ হয়। এগুলো উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Screen runs beside the read", bn: "স্ক্রিন পড়ার পাশে চলে" } }],
    },
    {
      title: { en: "Screen flags it", bn: "স্ক্রিন চিহ্নিত করে" },
      body: {
        en: "If the screen flags the question, the app cancels the answer. In parallel mode the started work is thrown away, but the user must wait for the check before seeing any result.",
        bn: "স্ক্রিন প্রশ্নটা চিহ্নিত করলে অ্যাপ উত্তর বাতিল করে। প্যারালাল হলে শুরু হওয়া কাজ ফেলে দেওয়া হয়, কিন্তু কোনো ফল দেখার আগে চেকের জন্য অপেক্ষা করতে হয়।",
      },
      changed: [{ kind: "change", text: { en: "Answer cancelled", bn: "উত্তর বাতিল" } }, { kind: "add", text: { en: "Work thrown away", bn: "কাজ ফেলে দেওয়া হলো" } }],
    },
    {
      title: { en: "Batch the report", bn: "রিপোর্ট ব্যাচে দিন" },
      body: {
        en: "Nobody waits for the weekly report on all answers. It goes to the Message Batches API: 50 % lower cost. Most batches end within 1 hour, but one can take up to 24 hours.",
        bn: "সব উত্তরের সাপ্তাহিক রিপোর্টের জন্য কেউ অপেক্ষা করে না। এটা Message Batches API-তে যায়: খরচ 50 % কম। বেশিরভাগ ব্যাচ 1 ঘণ্টায় শেষ হয়, তবে 24 ঘণ্টা পর্যন্ত লাগতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Weekly report, 50 % lower", bn: "সাপ্তাহিক রিপোর্ট, 50 % কম" } }],
    },
    {
      title: { en: "Break the cache", bn: "ক্যাশ ভাঙুন" },
      body: {
        en: "Put the question before the handbook and the prefix changes. The cache misses: 0 cached tokens, and the read goes back to 3 s. A cache hit needs the same prefix.",
        bn: "প্রশ্নটা হ্যান্ডবুকের আগে রাখলে প্রিফিক্স বদলে যায়। ক্যাশ মিস হয়: 0 ক্যাশ টোকেন, আর পড়া আবার 3 s। ক্যাশ হিটের জন্য একই প্রিফিক্স লাগে।",
      },
      changed: [{ kind: "change", text: { en: "Cache miss: 0 tokens", bn: "ক্যাশ মিস: 0 টোকেন" } }, { kind: "change", text: { en: "Read back to 3 s", bn: "পড়া আবার 3 s" } }],
    },
  ],
  learn: [
    { text: { en: "Where the wait comes from", bn: "অপেক্ষা কোথা থেকে আসে" }, step: 0 },
    { text: { en: "Streaming shows text early", bn: "স্ট্রিমিং আগেই লেখা দেখায়" }, step: 1 },
    { text: { en: "A cached prefix cuts the read", bn: "ক্যাশ করা প্রিফিক্স পড়া কমায়" }, step: 2 },
    { text: { en: "Parallel work and its cost", bn: "প্যারালাল কাজ আর তার দাম" }, step: 4 },
    { text: { en: "Batches suit work that can wait", bn: "অপেক্ষা করা যায় এমন কাজে ব্যাচ" }, step: 5 },
  ],
  recap: {
    en: "Streaming shows text sooner, caching shortens the read, and parallel work hides the screen. Batches are for work that can wait. The split of the 9 s is an example, not measured.",
    bn: "স্ট্রিমিং আগে লেখা দেখায়, ক্যাশিং পড়া ছোট করে, আর প্যারালাল কাজ স্ক্রিন লুকিয়ে দেয়। ব্যাচ অপেক্ষা করা যায় এমন কাজের জন্য। 9 s-এর ভাগ উদাহরণ, মাপা নয়।",
  },
};

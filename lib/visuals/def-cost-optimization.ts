import type { VisualDef } from "./defs.ts";

/** The text of the cost-optimization visual. Numbers marked "example" are not on the page. */
export const DEF: VisualDef = {
  id: "cost-optimization",
  title: { en: "The daily bill, lever by lever", bn: "দৈনিক বিল, এক এক উপায়ে" },
  promise: {
    en: "Apply caching, batch and caps and watch $110 fall toward $62.50 or less.",
    bn: "ক্যাশিং, ব্যাচ আর সীমা দিন, আর দেখুন $110 কমে $62.50-এর দিকে নামে, বা আরও কমে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Baseline: $110 a day", bn: "শুরু: দিনে $110" },
      body: {
        en: "10,000 requests a day. Each has 3,000 input tokens and 500 output tokens. Input costs $60 and output costs $50. The total is $110.",
        bn: "দিনে 10,000 রিকুয়েস্ট। প্রতিটায় 3,000 ইনপুট টোকেন ও 500 আউটপুট টোকেন। ইনপুটের খরচ $60, আউটপুটের $50। মোট $110।",
      },
      changed: [{ kind: "add", text: { en: "Input $60, output $50", bn: "ইনপুট $60, আউটপুট $50" } }],
    },
    {
      title: { en: "Output costs more", bn: "আউটপুটের দাম বেশি" },
      body: {
        en: "Prices are for each million tokens (MTok): input $2, output $10. So 5 M output tokens cost $50, while 30 M input tokens cost $60.",
        bn: "দাম প্রতি মিলিয়ন টোকেনে (MTok): ইনপুট $2, আউটপুট $10। তাই 5 M আউটপুট টোকেনের খরচ $50, আর 30 M ইনপুট টোকেনের $60।",
      },
      changed: [{ kind: "add", text: { en: "Prices: $2 and $10 / MTok", bn: "দাম: $2 ও $10 / MTok" } }],
    },
    {
      title: { en: "Cache the system prompt", bn: "সিস্টেম প্রম্পট ক্যাশ করুন" },
      body: {
        en: "2,500 of the 3,000 input tokens are the same system prompt in every request. A cache read costs $0.10 / MTok. Use the slider to change the cached tokens.",
        bn: "3,000 ইনপুট টোকেনের 2,500 প্রতিটা রিকুয়েস্টে একই সিস্টেম প্রম্পট। ক্যাশ রিডের দাম $0.10 / MTok। স্লাইডার (slider) দিয়ে ক্যাশ করা টোকেন বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Cache read $0.10 / MTok", bn: "ক্যাশ রিড $0.10 / MTok" } }, { kind: "change", text: { en: "Total: $62.50", bn: "মোট: $62.50" } }],
    },
    {
      title: { en: "Input falls to $12.50", bn: "ইনপুট নামল $12.50-এ" },
      body: {
        en: "25 M cached tokens cost $2.50 and the other 5 M input tokens cost $10. Input falls from $60 to $12.50. The day falls 43 %. Output is now the biggest part.",
        bn: "25 M ক্যাশ করা টোকেনের খরচ $2.50, বাকি 5 M ইনপুট টোকেনের $10। ইনপুট $60 থেকে $12.50-এ নামে। দিনের খরচ 43 % কমে। এখন আউটপুটই সবচেয়ে বড় অংশ।",
      },
      changed: [{ kind: "change", text: { en: "Input $12.50, saved 43 %", bn: "ইনপুট $12.50, সাশ্রয় 43 %" } }],
    },
    {
      title: { en: "Batch halves it", bn: "ব্যাচে অর্ধেক" },
      body: {
        en: "The Batch API gives 50 % off input and output, and the cache prices stack with it. Use it only if nobody waits. Example numbers: here all requests can wait.",
        bn: "Batch API ইনপুট ও আউটপুটে 50 % ছাড় দেয়, ক্যাশের দামের ওপরও তা খাটে। কেউ অপেক্ষা না করলেই ব্যবহার করুন। উদাহরণের সংখ্যা: এখানে সব রিকুয়েস্ট অপেক্ষা করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Batch: 50 % off", bn: "ব্যাচ: 50 % ছাড়" } }, { kind: "change", text: { en: "Total: $31.25", bn: "মোট: $31.25" } }],
    },
    {
      title: { en: "Cap the output", bn: "আউটপুটে সীমা দিন" },
      body: {
        en: "max_tokens limits one response. The model cannot see it, and a cut-off answer is still billed. Example numbers: a cap of 400 tokens. Run the evaluation set again.",
        bn: "max_tokens একটা রেসপন্সের দৈর্ঘ্য সীমিত করে। মডেল এটা দেখে না, আর কেটে যাওয়া উত্তরেরও বিল হয়। উদাহরণের সংখ্যা: 400 টোকেনের সীমা। ইভ্যালুয়েশন সেট আবার চালান।",
      },
      changed: [{ kind: "add", text: { en: "Cap: 400 tokens (example)", bn: "সীমা: 400 টোকেন (উদাহরণ)" } }, { kind: "change", text: { en: "Total: $26.25", bn: "মোট: $26.25" } }],
    },
    {
      title: { en: "Set a spend limit", bn: "খরচের সীমা দিন" },
      body: {
        en: "Your own spend limit is the last safety net if a bug sends too many requests. Example numbers: a limit of $40 a day. This day is under it.",
        bn: "কোনো বাগ অনেক বেশি রিকুয়েস্ট পাঠালে নিজের খরচের সীমাই শেষ নিরাপত্তা জাল। উদাহরণের সংখ্যা: দিনে $40 সীমা। এই দিন তার নিচে।",
      },
      changed: [{ kind: "add", text: { en: "Limit $40 a day (example)", bn: "সীমা দিনে $40 (উদাহরণ)" } }],
    },
    {
      title: { en: "Break it: cache misses", bn: "ভাঙুন: ক্যাশে নেই" },
      body: {
        en: "If the cached prefix changes between requests, nothing is read from the cache and input costs full price. The day reaches $50, over the limit, and the limit stops the job.",
        bn: "রিকুয়েস্টের মধ্যে ক্যাশ করা প্রিফিক্স বদলালে ক্যাশ থেকে কিছুই পড়া হয় না, ইনপুটের পুরো দাম লাগে। দিন $50-এ পৌঁছে সীমা পার করে, আর সীমা কাজটা থামায়।",
      },
      changed: [{ kind: "change", text: { en: "Cached tokens: 0", bn: "ক্যাশ করা টোকেন: 0" } }, { kind: "change", text: { en: "Total $50, over the limit", bn: "মোট $50, সীমার বেশি" } }],
    },
  ],
  learn: [
    { text: { en: "Why output costs more than input", bn: "আউটপুট কেন ইনপুটের চেয়ে দামি" }, step: 1 },
    { text: { en: "How caching cuts $110 to $62.50", bn: "ক্যাশিং কীভাবে $110 থেকে $62.50 করে" }, step: 3 },
    { text: { en: "What the batch discount adds", bn: "ব্যাচের ছাড় কী যোগ করে" }, step: 4 },
    { text: { en: "Why a cap and a spend limit matter", bn: "সীমা ও খরচের সীমা কেন জরুরি" }, step: 6 },
    { text: { en: "What a cache miss costs", bn: "ক্যাশে না পেলে কত খরচ" }, step: 7 },
  ],
  recap: {
    en: "Caching 2,500 of 3,000 input tokens cuts the day from $110 to $62.50, 43 % less. Batch and a cap cut more, but the cap, the batch and the limit use example numbers.",
    bn: "3,000-এর মধ্যে 2,500 ইনপুট টোকেন ক্যাশ করলে দিনের খরচ $110 থেকে $62.50 হয়, 43 % কম। ব্যাচ ও সীমা আরও কমায়, কিন্তু সীমা, ব্যাচ ও খরচের সীমায় উদাহরণের সংখ্যা আছে।",
  },
};

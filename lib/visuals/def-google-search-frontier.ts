import type { VisualDef } from "./defs.ts";

/** The text of the "choosing the next URL" visual. The delays, host counts and weights are example numbers. */
export const DEF: VisualDef = {
  id: "google-search-frontier",
  title: { en: "Choosing the next URL to crawl", bn: "পরের URL ক্রল করার বাছাই" },
  promise: {
    en: "The frontier picks by priority, then waits per host, so no site is flooded.",
    bn: "ফ্রন্টিয়ার আগে priority দেখে বাছে, তারপর হোস্ট ধরে অপেক্ষা করে, তাই কোনো সাইটে অতিরিক্ত চাপ পড়ে না।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Seed URLs enter", bn: "সিড URL ঢোকে" },
      body: {
        en: "The crawler starts with a list of well-known sites, the seed URLs. They go into the URL frontier, the part that chooses the next URL to crawl. The web has about 10 billion pages.",
        bn: "ক্রলার পরিচিত সাইটের একটা তালিকা দিয়ে শুরু করে, যাকে সিড URL বলে। সেগুলো URL frontier-এ যায়, যা ঠিক করে পরে কোন URL ক্রল হবে। ওয়েবে প্রায় 10 billion পেজ আছে।",
      },
      changed: [{ kind: "add", text: { en: "Seed URLs in the frontier", bn: "frontier-এ সিড URL" } }],
    },
    {
      title: { en: "Front queue by priority", bn: "priority অনুযায়ী front queue" },
      body: {
        en: "The front queues hold one priority level each: high, med and low. A queue is a waiting line. The sizes here are example numbers.",
        bn: "প্রতিটা front queue একটা priority level ধরে রাখে: high, med আর low। কিউ মানে অপেক্ষার লাইন। এখানকার আকারগুলো নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Three front queues", bn: "তিনটা front queue" } }],
    },
    {
      title: { en: "Selector favors high", bn: "সিলেক্টর high-কে বেশি নেয়" },
      body: {
        en: "The selector picks more often from the high-priority queues. Example numbers: out of 10 picks, 6 come from high, 3 from med and 1 from low. Picked URLs move on to the back queues.",
        bn: "সিলেক্টর high-priority কিউ থেকে বেশি বার বাছে। নমুনা সংখ্যা: 10 বারের মধ্যে 6 বার high, 3 বার med, 1 বার low। বাছা URL গুলো back queue-তে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Picks 6 : 3 : 1 (example)", bn: "বাছাই 6 : 3 : 1 (নমুনা)" } }],
    },
    {
      title: { en: "Back queue per host", bn: "হোস্ট প্রতি back queue" },
      body: {
        en: "All URLs of one host go to the same back queue. So the crawler can limit its speed for each host. Here are three example hosts. Use the slider to set the delay.",
        bn: "একটা হোস্টের সব URL একই back queue-তে যায়। তাই ক্রলার প্রতিটা হোস্টের গতি সীমিত রাখতে পারে। এখানে তিনটা নমুনা হোস্ট আছে। স্লাইডার দিয়ে বিলম্ব ঠিক করুন।",
      },
      changed: [{ kind: "add", text: { en: "One lane per host", bn: "হোস্ট প্রতি একটা লেন" } }, { kind: "add", text: { en: "Crawl rate chip", bn: "ক্রল হার চিপ" } }],
    },
    {
      title: { en: "Heap gives earliest host", bn: "heap সবচেয়ে আগের হোস্ট দেয়" },
      body: {
        en: "The heap stores the next allowed visit time of each host. The crawler takes the host with the earliest time. Other hosts keep it busy while one host waits, so the rate is hosts divided by delay.",
        bn: "heap প্রতিটা হোস্টের পরের অনুমোদিত visit-এর সময় রাখে। ক্রলার সবচেয়ে আগের সময়ের হোস্টটা নেয়। একটা হোস্ট অপেক্ষা করলে অন্যগুলো ক্রলারকে ব্যস্ত রাখে, তাই হার = হোস্ট ÷ বিলম্ব।",
      },
      changed: [{ kind: "add", text: { en: "Heap of next-visit times", bn: "পরের visit-এর সময়ের heap" } }, { kind: "change", text: { en: "Slider: less delay, higher rate", bn: "স্লাইডার: কম বিলম্ব, বেশি হার" } }],
    },
    {
      title: { en: "Crawl one page", bn: "একটা পেজ ক্রল" },
      body: {
        en: "The crawler fetches one page from a.com. That host must now wait its full delay before the next visit, while b.org and c.net stay ready. The delay is an example number.",
        bn: "ক্রলার a.com থেকে একটা পেজ আনে। এই হোস্টকে এখন পরের visit-এর আগে পুরো বিলম্ব অপেক্ষা করতে হবে, আর b.org ও c.net তৈরি থাকে। বিলম্বটা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Page fetched from a.com", bn: "a.com থেকে পেজ আনা" } }, { kind: "change", text: { en: "a.com waits its delay", bn: "a.com বিলম্বে অপেক্ষা করে" } }],
    },
    {
      title: { en: "Site returns 429", bn: "সাইট 429 ফেরত দেয়" },
      body: {
        en: "The site answers HTTP 429, too many requests. A polite crawler should slow down and try again later. A fixed rule is not enough, because the crawler must react to what the site says.",
        bn: "সাইট HTTP 429 উত্তর দেয়, মানে অনেক বেশি অনুরোধ। ভদ্র ক্রলারের গতি কমানো আর পরে আবার চেষ্টা করা উচিত। শুধু স্থির নিয়ম যথেষ্ট নয়, কারণ সাইটের উত্তর দেখে ক্রলারকে সাড়া দিতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Answer: HTTP 429", bn: "উত্তর: HTTP 429" } }],
    },
    {
      title: { en: "Host waits longer", bn: "হোস্ট বেশি অপেক্ষা করে" },
      body: {
        en: "The crawler lengthens the wait for a.com. Example: the delay doubles. The heap now puts b.org on top, so the crawler stays busy while a.com rests.",
        bn: "ক্রলার a.com-এর অপেক্ষা বাড়ায়। নমুনা: বিলম্ব দ্বিগুণ হয়। heap এখন b.org-কে সামনে আনে, তাই a.com বিশ্রাম নেওয়ার সময়ও ক্রলার ব্যস্ত থাকে।",
      },
      changed: [{ kind: "change", text: { en: "a.com delay x2 (example)", bn: "a.com বিলম্ব x2 (নমুনা)" } }, { kind: "change", text: { en: "Next host: b.org", bn: "পরের হোস্ট: b.org" } }],
    },
  ],
  recap: {
    en: "The frontier picks by priority in the front queues, then gives each host its own back queue and a next-visit time in a heap. One host alone leaves the crawler idle; many hosts keep it busy while each stays slow. The delays and weights are example numbers.",
    bn: "ফ্রন্টিয়ার front queue-তে priority ধরে বাছে, তারপর প্রতিটা হোস্টকে নিজের back queue আর heap-এ পরের visit-এর সময় দেয়। একটা হোস্ট একা থাকলে ক্রলার বসে থাকে; অনেক হোস্ট থাকলে প্রতিটা ধীর থাকলেও ক্রলার ব্যস্ত থাকে। বিলম্ব আর ওজন নমুনা সংখ্যা।",
  },
  learn: [
    { text: { en: "Why the front queues have priorities", bn: "front queue-তে কেন priority থাকে" }, step: 2 },
    { text: { en: "Why one host gets one back queue", bn: "কেন একটা হোস্টের একটা back queue" }, step: 3 },
    { text: { en: "How the heap picks the next host", bn: "heap কীভাবে পরের হোস্ট বাছে" }, step: 4 },
    { text: { en: "Why many hosts keep the crawler busy", bn: "কেন অনেক হোস্ট ক্রলারকে ব্যস্ত রাখে" }, step: 4 },
    { text: { en: "How HTTP 429 slows a host", bn: "HTTP 429 কীভাবে হোস্টকে ধীর করে" }, step: 7 },
  ],
};

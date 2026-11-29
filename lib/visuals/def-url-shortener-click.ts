import type { VisualDef } from "./defs.ts";

/** The text of the URL shortener click visual. The hit rate and its split are example numbers. */
export const DEF: VisualDef = {
  id: "url-shortener-click",
  title: { en: "Why a click is cheap", bn: "কেন একটা ক্লিক সস্তা" },
  promise: {
    en: "A click passes layers of copies, so the database sees few reads. Move the hit rate and watch it drop.",
    bn: "একটা ক্লিক কপির কয়েকটা লেয়ার পার হয়, তাই ডেটাবেসে কম রিড পৌঁছায়। হিট রেট সরান আর কমতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Get a short code", bn: "একটা শর্ট কোড নিন" },
      body: {
        en: "Creating a link gets a code of 7 base62 characters. That gives about 3.5 trillion codes. The code here is only an example.",
        bn: "লিংক তৈরি করলে 7টা base62 অক্ষরের একটা কোড মেলে। এতে প্রায় 3.5 trillion কোড হয়। এখানকার কোডটা শুধু উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Short code aZ3k9Qx", bn: "শর্ট কোড aZ3k9Qx" } }, { kind: "add", text: { en: "62^7 codes", bn: "62^7টা কোড" } }],
    },
    {
      title: { en: "Save code and URL", bn: "কোড আর URL সেভ করুন" },
      body: {
        en: "The server saves the pair “short code to long link” in the database. One record is about 2.5 KB. Writes are rare: 100 reads for each write.",
        bn: "সার্ভার “শর্ট কোড থেকে লং লিংক” জোড়াটা ডেটাবেসে সেভ করে। একটা রেকর্ড প্রায় 2.5 KB। লেখা কম: প্রতি লেখায় 100টা পড়া।",
      },
      changed: [{ kind: "add", text: { en: "Record in the database, 2.5 KB", bn: "ডেটাবেসে রেকর্ড, 2.5 KB" } }],
    },
    {
      title: { en: "Clicks arrive", bn: "ক্লিক আসে" },
      body: {
        en: "Now people open the short link. The design expects about 100 thousand read requests per second. They all go to the CDN first.",
        bn: "এবার মানুষ শর্ট লিংক খোলে। ডিজাইনে প্রতি সেকেন্ডে প্রায় 100 হাজার রিড অনুরোধ ধরা হয়। সবাই আগে CDN-এ যায়।",
      },
      changed: [{ kind: "add", text: { en: "100k reads/s reach the CDN", bn: "100k রিড/s CDN-এ পৌঁছায়" } }],
    },
    {
      title: { en: "CDN answers some", bn: "CDN কিছু উত্তর দেয়" },
      body: {
        en: "The CDN keeps copies close to users. It answers some clicks from memory. The rest go on. The split between layers is an example.",
        bn: "CDN ব্যবহারকারীর কাছে কপি রাখে। সে কিছু ক্লিকের উত্তর মেমরি থেকে দেয়। বাকিরা এগিয়ে যায়। লেয়ারদের ভাগ উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "CDN answers, the rest go on", bn: "CDN উত্তর দেয়, বাকিরা এগোয়" } }, { kind: "change", text: { en: "Reads on the link drop", bn: "লিংকে রিড কমে" } }],
    },
    {
      title: { en: "Proxy and cache", bn: "প্রক্সি আর ক্যাশ" },
      body: {
        en: "The reverse proxy and the cache answer more. The cache holds the popular links: about 20% of links get about 80% of clicks.",
        bn: "রিভার্স প্রক্সি আর ক্যাশ আরও উত্তর দেয়। ক্যাশ জনপ্রিয় লিংক রাখে: প্রায় 20% লিংক প্রায় 80% ক্লিক পায়।",
      },
      changed: [{ kind: "add", text: { en: "Proxy and cache answer", bn: "প্রক্সি ও ক্যাশ উত্তর দেয়" } }, { kind: "change", text: { en: "Fewer reads go on", bn: "কম রিড এগোয়" } }],
    },
    {
      title: { en: "Misses reach database", bn: "মিস ডেটাবেসে পৌঁছায়" },
      body: {
        en: "Only the misses reach the database. At a 90% hit rate that is 10k reads/s; at 99% it is 1k. Move the slider to see it.",
        bn: "শুধু মিসগুলো ডেটাবেসে পৌঁছায়। 90% হিট রেটে সেটা 10k রিড/s; 99%-এ 1k। স্লাইডার সরিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Database sees only the misses", bn: "ডেটাবেস শুধু মিস দেখে" } }],
    },
    {
      title: { en: "301 redirect", bn: "301 রিডাইরেক্ট" },
      body: {
        en: "The server answers with a 301 redirect that holds the long address. The public cache header lets the CDN and the proxy keep a copy.",
        bn: "সার্ভার 301 রিডাইরেক্ট দিয়ে উত্তর দেয়, যাতে লং অ্যাড্রেস থাকে। public ক্যাশ হেডার CDN আর প্রক্সিকে কপি রাখতে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "301 to the long URL", bn: "লং URL-এ 301" } }, { kind: "add", text: { en: "Public copy at CDN and proxy", bn: "CDN ও প্রক্সিতে public কপি" } }],
    },
    {
      title: { en: "Entry expires", bn: "এন্ট্রির মেয়াদ শেষ" },
      body: {
        en: "The page suggests a time-to-live of one day. After it, a cached entry expires, and the next click for that link goes on to the database.",
        bn: "পেজ এক দিনের time-to-live প্রস্তাব করে। তার পরে ক্যাশের এন্ট্রি মেয়াদোত্তীর্ণ হয়, আর ওই লিংকের পরের ক্লিক ডেটাবেসে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Cache entry expired, TTL 1 day", bn: "ক্যাশ এন্ট্রি শেষ, TTL 1 দিন" } }],
    },
  ],
  learn: [
    { text: { en: "A short code of 7 characters gives about 3.5 trillion codes", bn: "7 অক্ষরের শর্ট কোডে প্রায় 3.5 trillion কোড হয়" }, step: 0 },
    { text: { en: "Reads are 100 times more than writes", bn: "পড়া লেখার চেয়ে 100 গুণ বেশি" }, step: 1 },
    { text: { en: "Each layer of copies answers some clicks", bn: "কপির প্রতিটা লেয়ার কিছু ক্লিকের উত্তর দেয়" }, step: 4 },
    { text: { en: "The database sees only the misses", bn: "ডেটাবেস শুধু মিস দেখে" }, step: 5 },
    { text: { en: "A TTL makes a cached entry expire", bn: "TTL ক্যাশের এন্ট্রির মেয়াদ শেষ করে" }, step: 7 },
  ],
  recap: {
    en: "Clicks pass the CDN, the proxy and the cache first, so the database sees only the misses. The hit rates are example numbers, not measured.",
    bn: "ক্লিক আগে CDN, প্রক্সি আর ক্যাশ পার হয়, তাই ডেটাবেস শুধু মিস দেখে। হিট রেট উদাহরণ সংখ্যা, মাপা নয়।",
  },
};

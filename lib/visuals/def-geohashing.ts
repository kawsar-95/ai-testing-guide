import type { VisualDef } from "./defs.ts";

/** The text of the geohashing visual. The cafes, the 20 m gap and the 8 cafes are example numbers. */
export const DEF: VisualDef = {
  id: "geohashing",
  title: { en: "Geohash precision and cell edges", bn: "জিওহ্যাশের প্রিসিশন ও সেলের কিনারা" },
  promise: {
    en: "Lengthen a geohash and watch cells shrink, then miss a cafe across an edge.",
    bn: "জিওহ্যাশ লম্বা করুন, সেল ছোট হতে দেখুন, তারপর কিনারার ওপারের একটি ক্যাফে বাদ পড়তে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Whole map, one cell", bn: "পুরো ম্যাপ, একটি সেল" },
      body: {
        en: "An app must show the cafes near you. Scanning every cafe for each request is too much. A short key names a cell. Now the whole map is one cell with all 8 cafes (example numbers).",
        bn: "অ্যাপকে আপনার কাছের ক্যাফেগুলো দেখাতে হয়। প্রতিটি অনুরোধে সব ক্যাফে স্ক্যান করা অনেক বেশি। একটি ছোট কী একটি সেলকে নাম দেয়। এখন পুরো ম্যাপ একটি সেল, তাতে সব 8টি ক্যাফে (উদাহরণের সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "One cell: the whole map", bn: "একটি সেল: পুরো ম্যাপ" } },
        { kind: "add", text: { en: "8 example cafes", bn: "8টি উদাহরণ ক্যাফে" } },
      ],
    },
    {
      title: { en: "Longer code, smaller cells", bn: "লম্বা কোড, ছোট সেল" },
      body: {
        en: "Precision is the length of the code. A long code names a small cell; a short code names a large one. Move the slider. Each level doubles the cells in a row.",
        bn: "প্রিসিশন হলো কোডের দৈর্ঘ্য। লম্বা কোড ছোট সেলকে নাম দেয়, ছোট কোড বড় সেলকে। স্লাইডার সরান। প্রতি লেভেলে এক সারির সেল দ্বিগুণ হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Slider: code length", bn: "স্লাইডার: কোডের দৈর্ঘ্য" } },
        { kind: "change", text: { en: "Cells shrink as it grows", bn: "কোড বাড়লে সেল ছোট হয়" } },
      ],
    },
    {
      title: { en: "Code names a cell", bn: "কোড একটি সেলকে নাম দেয়" },
      body: {
        en: "The key of your cell picks the cafes to read. Only cafes inside that cell are listed, so the database does not scan the whole world. The cafes here are example numbers.",
        bn: "আপনার সেলের কী ঠিক করে কোন ক্যাফে পড়া হবে। শুধু ওই সেলের ভেতরের ক্যাফে তালিকায় আসে, তাই ডেটাবেস পুরো দুনিয়া স্ক্যান করে না। ক্যাফেগুলো উদাহরণ।",
      },
      changed: [
        { kind: "add", text: { en: "Key of your cell", bn: "আপনার সেলের কী" } },
        { kind: "add", text: { en: "Cafes inside it listed", bn: "ভেতরের ক্যাফের তালিকা" } },
      ],
    },
    {
      title: { en: "Quadtree splits in four", bn: "কোয়াডট্রি চারভাগ হয়" },
      body: {
        en: "A quadkey names a map tile at one level. Each tile splits into 4 tiles at the next level. Level L is 2^L tiles wide and high, so 4^L tiles (the tutorial's own arithmetic).",
        bn: "কোয়াডকি একটি লেভেলে একটি ম্যাপ টাইলকে নাম দেয়। প্রতিটি টাইল পরের লেভেলে 4টি টাইলে ভাগ হয়। লেভেল L-এ প্রস্থে ও উচ্চতায় 2^L টাইল, তাই মোট 4^L টাইল (টিউটোরিয়ালের নিজের হিসাব)।",
      },
      changed: [
        { kind: "add", text: { en: "Quadtree: 4 children", bn: "কোয়াডট্রি: 4টি শাখা" } },
        { kind: "change", text: { en: "Tiles = 4^L", bn: "টাইলের সংখ্যা = 4^L" } },
      ],
    },
    {
      title: { en: "Digit per level", bn: "প্রতি লেভেলে একটি অঙ্ক" },
      body: {
        en: "Each level adds one digit to the quadkey. Its first digits are the key of the parent tile, and its length equals the level. On the page, tile (3, 5) at level 3 is “213”.",
        bn: "প্রতি লেভেলে কোয়াডকিতে একটি অঙ্ক যোগ হয়। প্রথম অঙ্কগুলো প্যারেন্ট টাইলের কী, আর কী-এর দৈর্ঘ্য লেভেলের সমান। পাতায় লেভেল 3-এ টাইল (3, 5)-এর কী “213”।",
      },
      changed: [
        { kind: "add", text: { en: "Key grows one digit", bn: "কী-তে একটি অঙ্ক বাড়ে" } },
        { kind: "add", text: { en: "Parent key is the start", bn: "প্যারেন্টের কী হলো শুরু" } },
      ],
    },
    {
      title: { en: "The edge problem", bn: "কিনারার সমস্যা" },
      body: {
        en: "Cafe B is the nearest, about 20 m away (example), but it sits across a cell edge. Searching your own cell lists other cafes and misses B. Near points can have different codes.",
        bn: "ক্যাফে B সবচেয়ে কাছে, প্রায় 20 m দূরে (উদাহরণ), কিন্তু সেটি সেলের কিনারার ওপারে। নিজের সেল খুঁজলে অন্য ক্যাফে আসে, B বাদ পড়ে। কাছের পয়েন্টের কোড আলাদা হতে পারে।",
      },
      changed: [
        { kind: "add", text: { en: "Cell edge between you and B", bn: "আপনার ও B-এর মাঝে সেলের কিনারা" } },
        { kind: "change", text: { en: "Own cell only: B missed", bn: "শুধু নিজের সেল: B বাদ" } },
      ],
    },
    {
      title: { en: "Check 1+8 cells", bn: "1+8 সেল পরীক্ষা করুন" },
      body: {
        en: "Redis checks the 1+8 areas needed to cover the search shape, then drops what lies outside. The next cell holds cafe B, so it is found. Use the switch to compare.",
        bn: "Redis পুরো আকৃতি ঢাকতে দরকারি 1+8 টি এলাকা পরীক্ষা করে, তারপর বাইরের জিনিস বাদ দেয়। পাশের সেলে ক্যাফে B আছে, তাই সেটি পাওয়া যায়। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [
        { kind: "change", text: { en: "9 cells searched", bn: "9টি সেল খোঁজা হয়" } },
        { kind: "add", text: { en: "B found", bn: "B পাওয়া গেছে" } },
      ],
    },
    {
      title: { en: "Break it: too precise", bn: "ভাঙুন: অতি নিখুঁত" },
      body: {
        en: "A longer code means more, smaller cells: level 6 has 4096 tiles. Elasticsearch warns that high precision can cost much RAM and result size. Length 12 gives cells under one square metre. Filter a small area first.",
        bn: "লম্বা কোড মানে বেশি, ছোট সেল: লেভেল 6-এ 4096 টি টাইল। Elasticsearch সতর্ক করে, উঁচু প্রিসিশনে অনেক RAM ও বড় ফলাফল লাগতে পারে। দৈর্ঘ্য 12-এ সেল এক বর্গমিটারের কম। আগে ছোট এলাকায় ফিল্টার করুন।",
      },
      changed: [
        { kind: "add", text: { en: "Level 6: 4096 tiles", bn: "লেভেল 6: 4096 টি টাইল" } },
        { kind: "change", text: { en: "Tiny cells: 1+8 misses B", bn: "ছোট সেলে 1+8-ও B হারায়" } },
      ],
    },
  ],
  learn: [
    { text: { en: "A longer code names a smaller cell", bn: "লম্বা কোড ছোট সেলকে নাম দেয়" }, step: 1 },
    { text: { en: "Why a quadkey has 4^L tiles", bn: "কোয়াডকিতে কেন 4^L টাইল" }, step: 3 },
    { text: { en: "A parent key starts the child key", bn: "প্যারেন্টের কী দিয়ে সন্তানের কী শুরু" }, step: 4 },
    { text: { en: "Why one cell can miss a near cafe", bn: "কেন একটি সেল কাছের ক্যাফে হারায়" }, step: 5 },
    { text: { en: "Why Redis checks 1+8 areas", bn: "Redis কেন 1+8 এলাকা দেখে" }, step: 6 },
  ],
  recap: {
    en: "A longer code names a smaller cell. Searching only your own cell can miss a near cafe across an edge; checking 1+8 cells finds it. Too much precision costs RAM. Distances and cafes are example numbers.",
    bn: "লম্বা কোড ছোট সেলকে নাম দেয়। শুধু নিজের সেল খুঁজলে কিনারার ওপারের কাছের ক্যাফে বাদ পড়তে পারে; 1+8 সেল দেখলে পাওয়া যায়। বেশি প্রিসিশনে RAM বাড়ে। দূরত্ব ও ক্যাফেগুলো উদাহরণ সংখ্যা।",
  },
};

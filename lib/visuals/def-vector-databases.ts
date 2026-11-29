import type { VisualDef } from "./defs.ts";

/** The text of the vector-databases visual. */
export const DEF: VisualDef = {
  id: "vector-databases",
  title: { en: "Exact versus approximate vector search", bn: "Exact বনাম approximate ভেক্টর সার্চ" },
  promise: {
    en: "Turn up ef_search and see recall rise while the query slows, then add a filter and watch rows vanish.",
    bn: "ef_search বাড়ান আর দেখুন recall বাড়ে কিন্তু কুয়েরি ধীর হয়, তারপর ফিল্টার যোগ করুন আর দেখুন সারি কমে যায়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Text becomes a vector", bn: "টেক্সট হয় ভেক্টর" },
      body: {
        en: "An embedding model turns a text into a vector. text-embedding-3-small returns 1536 numbers by default. The question becomes a vector the same way.",
        bn: "একটা এমবেডিং মডেল টেক্সটকে ভেক্টরে বদলায়। text-embedding-3-small ডিফল্টভাবে 1536টা সংখ্যা দেয়। প্রশ্নও একই ভাবে ভেক্টর হয়।",
      },
      changed: [{ kind: "add", text: { en: "Vector of 1536 numbers", bn: "1536টা সংখ্যার ভেক্টর" } }],
    },
    {
      title: { en: "Store the vectors", bn: "ভেক্টরগুলো রাখুন" },
      body: {
        en: "The database stores each vector, often with an ID and metadata. In pgvector a vector is a column type: vector(1536). The 40 dots are example numbers, a small sample.",
        bn: "ডেটাবেস প্রতিটা ভেক্টর রাখে, প্রায়ই ID আর মেটাডেটা সহ। pgvector-এ ভেক্টর একটা কলাম টাইপ: vector(1536)। ৪০টা বিন্দু উদাহরণ সংখ্যা, ছোট একটা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "40 sample vectors stored", bn: "৪০টা নমুনা ভেক্টর জমা" } }],
    },
    {
      title: { en: "Distance finds neighbours", bn: "দূরত্ব দিয়ে প্রতিবেশী" },
      body: {
        en: "The query sorts rows by distance and takes the first 5. The operator <=> is cosine distance. The nearest vectors are the closest in meaning. Green dots are the true neighbours.",
        bn: "কুয়েরি সারিগুলো দূরত্ব অনুযায়ী সাজিয়ে প্রথম ৫টা নেয়। <=> হলো cosine দূরত্ব। সবচেয়ে কাছের ভেক্টর অর্থে সবচেয়ে কাছের। সবুজ বিন্দুগুলো আসল প্রতিবেশী।",
      },
      changed: [{ kind: "add", text: { en: "Operator <=>, LIMIT 5", bn: "অপারেটর <=>, LIMIT 5" } }],
    },
    {
      title: { en: "No index: exact", bn: "ইনডেক্স নেই: exact" },
      body: {
        en: "Without an index, pgvector checks every row. This is exact search, with perfect recall. It is slow: the page's example takes 2 seconds for 200,000 chunks.",
        bn: "ইনডেক্স ছাড়া pgvector প্রতিটা সারি দেখে। এটা exact সার্চ, recall নিখুঁত। কিন্তু ধীর: পেজের উদাহরণে ২,০০,০০০ চাঙ্কে ২ সেকেন্ড লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Recall 100%, 2000 ms", bn: "রিকল 100%, 2000 ms" } }],
    },
    {
      title: { en: "HNSW index: approximate", bn: "HNSW ইনডেক্স: approximate" },
      body: {
        en: "An HNSW index makes search approximate: faster, but it can miss neighbours, so results can change. The page's example drops to 30 ms. The recall numbers are examples, not measured.",
        bn: "HNSW ইনডেক্স সার্চকে approximate করে: দ্রুত, কিন্তু কিছু প্রতিবেশী বাদ পড়তে পারে, তাই ফল বদলায়। পেজের উদাহরণে ৩০ ms। recall সংখ্যা উদাহরণ, মাপা নয়।",
      },
      changed: [{ kind: "change", text: { en: "Time falls, recall drops", bn: "সময় কমে, recall কমে" } }, { kind: "add", text: { en: "Red rings: missed neighbours", bn: "লাল রিং: বাদ পড়া প্রতিবেশী" } }],
    },
    {
      title: { en: "Raise ef_search", bn: "ef_search বাড়ান" },
      body: {
        en: "A higher hnsw.ef_search gives better recall but slower queries. Move the slider and watch both bars. Time and recall for other values are example numbers.",
        bn: "hnsw.ef_search বেশি দিলে recall ভালো হয় কিন্তু কুয়েরি ধীর হয়। স্লাইডার সরান আর দুটো বারই দেখুন। অন্য মানের সময় ও recall উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Slider: recall up, time up", bn: "স্লাইডার: recall ও সময় বাড়ে" } }],
    },
    {
      title: { en: "Filter runs after scan", bn: "ফিল্টার স্ক্যানের পরে" },
      body: {
        en: "pgvector applies the WHERE filter after the index scan. With the default ef_search of 40 and a filter that matches 10% of rows, about 4 rows come back, not 5.",
        bn: "pgvector ইনডেক্স স্ক্যানের পরে WHERE ফিল্টার বসায়। ডিফল্ট ef_search ৪০ আর ১০% সারির সাথে মেলে এমন ফিল্টারে প্রায় ৪টা সারি ফেরত আসে, ৫টা নয়।",
      },
      changed: [{ kind: "add", text: { en: "Filter: 10% match", bn: "ফিল্টার: ১০% মেলে" } }, { kind: "change", text: { en: "Rows returned: 4 of 5", bn: "ফেরত সারি: ৫-এর মধ্যে ৪" } }],
    },
    {
      title: { en: "Iterative scan fills up", bn: "iterative scan ভরে দেয়" },
      body: {
        en: "Since version 0.8.0, iterative index scans read more of the index until enough rows match. The same query with the same filter now returns all 5 rows.",
        bn: "ভার্সন 0.8.0 থেকে iterative index scans যথেষ্ট সারি না মেলা পর্যন্ত ইনডেক্সের আরও অংশ পড়ে। একই কুয়েরি আর একই ফিল্টারে এখন ৫টা সারিই আসে।",
      },
      changed: [{ kind: "add", text: { en: "Iterative scan on", bn: "iterative scan চালু" } }, { kind: "change", text: { en: "Rows returned: 5 of 5", bn: "ফেরত সারি: ৫-এর মধ্যে ৫" } }],
    },
  ],
  learn: [
    { text: { en: "How a text becomes a vector of 1536 numbers", bn: "টেক্সট কীভাবে 1536 সংখ্যার ভেক্টর হয়" }, step: 0 },
    { text: { en: "Why exact search is slow but complete", bn: "exact সার্চ কেন ধীর কিন্তু সম্পূর্ণ" }, step: 3 },
    { text: { en: "How a higher ef_search trades speed for recall", bn: "বেশি ef_search কীভাবে গতির বদলে recall দেয়" }, step: 5 },
    { text: { en: "Why a filter after the scan returns too few rows", bn: "স্ক্যানের পরের ফিল্টার কেন খুব কম সারি দেয়" }, step: 6 },
    { text: { en: "How iterative index scans fix it", bn: "iterative index scans কীভাবে এটা ঠিক করে" }, step: 7 },
  ],
  recap: {
    en: "An index makes search approximate: faster, with some misses. A higher ef_search finds more but is slower. A filter after the scan can leave about 4 rows of 5; an iterative scan fills the gap.",
    bn: "ইনডেক্স সার্চকে approximate করে: দ্রুত, কিছু বাদ পড়ে। বেশি ef_search বেশি পায় কিন্তু ধীর। স্ক্যানের পরের ফিল্টারে ৫টার মধ্যে প্রায় ৪টা থাকতে পারে; iterative scan ফাঁক ভরে দেয়।",
  },
};

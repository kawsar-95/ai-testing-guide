import type { VisualDef } from "./defs.ts";

/** The text of the retrieval-engineering visual. Numbers other than 9, 1, 60, 50, 10, 3 and 100 are example numbers. */
export const DEF: VisualDef = {
  id: "ai-retrieval-engineering",
  title: { en: "Two lists, one fused ranking", bn: "দুটো তালিকা, একটা জোড়া র‍্যাঙ্কিং" },
  promise: {
    en: "Fuse a vector list and a keyword list with RRF, then rerank wide to narrow, until error E-4012 lands near the top.",
    bn: "RRF দিয়ে ভেক্টর আর কিওয়ার্ড তালিকা জোড়া দিন, তারপর রির‍্যাঙ্ক করে ছোট করুন, যতক্ষণ E-4012 ওপরের কাছে না আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Vector only", bn: "শুধু ভেক্টর" },
      body: {
        en: "A user asks about error E-4012. Vector search finds pages with a similar meaning. The exact page for E-4012 is at rank 9, outside the top 5. Ranks and other pages are example numbers.",
        bn: "একজন ব্যবহারকারী E-4012 এরর নিয়ে জিজ্ঞেস করেন। ভেক্টর সার্চ একই অর্থের পেজ খুঁজে পায়। E-4012-এর আসল পেজ 9 নম্বরে, সেরা 5-এর বাইরে। অন্য পেজ ও র‍্যাঙ্ক উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Vector list: E-4012 at rank 9", bn: "ভেক্টর তালিকা: E-4012 র‍্যাঙ্ক 9" } }],
    },
    {
      title: { en: "BM25 keyword list", bn: "BM25 কিওয়ার্ড তালিকা" },
      body: {
        en: "BM25 is a keyword ranking function. It searches for the exact text E-4012, so the page is at rank 1 in the keyword list.",
        bn: "BM25 একটা কিওয়ার্ড র‍্যাঙ্কিং ফাংশন। সে হুবহু E-4012 টেক্সট খোঁজে, তাই কিওয়ার্ড তালিকায় পেজটা 1 নম্বরে।",
      },
      changed: [{ kind: "add", text: { en: "BM25 list: E-4012 at rank 1", bn: "BM25 তালিকা: E-4012 র‍্যাঙ্ক 1" } }],
    },
    {
      title: { en: "RRF fuses both", bn: "RRF দুটো জোড়ে" },
      body: {
        en: "Reciprocal rank fusion adds 1 / (k + rank) from each list, with k = 60. E-4012 gets 1/69 + 1/61 and moves to rank 3. Use the switch to drop BM25. Other pages are example numbers.",
        bn: "RRF প্রতিটা তালিকা থেকে 1 / (k + rank) যোগ করে, k = 60। E-4012 পায় 1/69 + 1/61 আর 3 নম্বরে ওঠে। সুইচ দিয়ে BM25 বাদ দিন। অন্য পেজ উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Fused rank of E-4012: 3", bn: "E-4012-এর জোড়া র‍্যাঙ্ক: 3" } }, { kind: "change", text: { en: "Rank 9 becomes rank 3", bn: "র‍্যাঙ্ক 9 হয় র‍্যাঙ্ক 3" } }],
    },
    {
      title: { en: "Retrieve 50 chunks", bn: "50টা চাংক আনুন" },
      body: {
        en: "The app does not stop at 5. It retrieves 50 chunks from the fused list. Retrieve wide first, then sort again.",
        bn: "অ্যাপ 5-এ থামে না। জোড়া তালিকা থেকে সে 50টা চাংক আনে। আগে চওড়া করে আনুন, তারপর আবার সাজান।",
      },
      changed: [{ kind: "add", text: { en: "50 chunks retrieved", bn: "50টা চাংক আনা হলো" } }],
    },
    {
      title: { en: "Rerank, keep 10", bn: "রির‍্যাঙ্ক, 10টা রাখুন" },
      body: {
        en: "A reranker is a second model. It scores each chunk against the query and gives a better order. The app keeps the top 10. This adds time.",
        bn: "reranker হলো দ্বিতীয় মডেল। সে কুয়েরির সঙ্গে মিলিয়ে প্রতিটা চাংকের স্কোর দেয়, ভালো ক্রম ফেরত দেয়। অ্যাপ সেরা 10টা রাখে। এতে সময় বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "50 chunks become top 10", bn: "50টা চাংক হয় সেরা 10" } }],
    },
    {
      title: { en: "Filter by version", bn: "ভার্সন দিয়ে ফিল্টার" },
      body: {
        en: "Each chunk has a product_version field. A user on version 3 gets only version 3 chunks. The filter works inside the search query.",
        bn: "প্রতিটা চাংকে product_version ফিল্ড আছে। ভার্সন 3-এর ব্যবহারকারী শুধু ভার্সন 3-এর চাংক পান। ফিল্টার সার্চ কুয়েরির ভেতরেই কাজ করে।",
      },
      changed: [{ kind: "add", text: { en: "Metadata filter: version 3", bn: "মেটাডেটা ফিল্টার: ভার্সন 3" } }],
    },
    {
      title: { en: "Break it: no test set", bn: "ভাঙুন: টেস্ট সেট নেই" },
      body: {
        en: "The team changed every knob by feel. Nobody can say if a change helped. A golden set of 100 questions, each with its known right chunk, measures each change.",
        bn: "টিম প্রতিটা সেটিং আন্দাজে বদলেছে। কোনো পরিবর্তন কাজে লাগল কি না কেউ বলতে পারে না। 100 প্রশ্নের একটা গোল্ডেন সেট, প্রতিটার সঠিক চাংকসহ, প্রতিটা পরিবর্তন মাপে।",
      },
      changed: [{ kind: "add", text: { en: "Golden set: 100 questions", bn: "গোল্ডেন সেট: 100 প্রশ্ন" } }, { kind: "change", text: { en: "Tuned by feel: no test set", bn: "আন্দাজে টিউন: টেস্ট সেট নেই" } }],
    },
  ],
  learn: [
    { text: { en: "Why vector search can miss exact codes", bn: "ভেক্টর সার্চ কেন হুবহু কোড মিস করে" }, step: 0 },
    { text: { en: "How RRF fuses two lists", bn: "RRF কীভাবে দুটো তালিকা জোড়ে" }, step: 2 },
    { text: { en: "Retrieve wide, rerank, keep 10", bn: "চওড়া আনুন, রির‍্যাঙ্ক করুন, 10টা রাখুন" }, step: 4 },
    { text: { en: "Why a metadata filter matters", bn: "মেটাডেটা ফিল্টার কেন জরুরি" }, step: 5 },
    { text: { en: "Why you need a golden set", bn: "গোল্ডেন সেট কেন লাগে" }, step: 6 },
  ],
  recap: {
    en: "BM25 plus RRF moves E-4012 from rank 9 to rank 3. Then retrieve 50, rerank to 10, and filter by version. Measure every change with a golden set. Other ranks are example numbers.",
    bn: "BM25 আর RRF E-4012-কে 9 থেকে 3 নম্বরে আনে। তারপর 50টা আনুন, রির‍্যাঙ্ক করে 10টা রাখুন, ভার্সন দিয়ে ফিল্টার করুন। প্রতিটা পরিবর্তন গোল্ডেন সেটে মাপুন। অন্য র‍্যাঙ্ক উদাহরণ সংখ্যা।",
  },
};

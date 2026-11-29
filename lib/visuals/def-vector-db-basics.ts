import type { VisualDef } from "./defs.ts";

/** The text of the vector-db-basics visual. The vectors, chunk letters and sources are example numbers. */
export const DEF: VisualDef = {
  id: "vector-db-basics",
  title: { en: "Cosine, dot product or distance", bn: "কোসাইন, ডট প্রোডাক্ট নাকি দূরত্ব" },
  promise: {
    en: "Change a vector's length and see which metric changes the ranking.",
    bn: "একটা ভেক্টরের দৈর্ঘ্য বদলান আর দেখুন কোন মেট্রিকে র‍্যাঙ্ক বদলায়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Store chunks as vectors", bn: "চাঙ্ক ভেক্টর হিসেবে রাখুন" },
      body: {
        en: "Every chunk becomes an id, a vector and a metadata document. Here chunks A, B and C are arrows from the origin. The numbers are example numbers.",
        bn: "প্রতিটা চাঙ্ক হয় একটা id, একটা ভেক্টর আর একটা metadata document। এখানে A, B, C চাঙ্ক মূলবিন্দু থেকে তীর। সংখ্যাগুলো উদাহরণ।",
      },
      changed: [
        { kind: "add", text: { en: "Chunks A, B, C as vectors", bn: "A, B, C চাঙ্ক ভেক্টর হিসেবে" } },
        { kind: "add", text: { en: "Metadata: source", bn: "মেটাডেটা: source" } },
      ],
    },
    {
      title: { en: "Embed the query", bn: "প্রশ্ন embed করুন" },
      body: {
        en: "The question is embedded with the same model that embedded the documents. So the query becomes a vector q in the same space as the chunks.",
        bn: "প্রশ্নটা সেই একই মডেল দিয়ে embed হয় যা ডকুমেন্ট embed করেছিল। তাই কোয়েরি একটা ভেক্টর q হয়ে চাঙ্কগুলোর একই স্পেসে বসে।",
      },
      changed: [{ kind: "add", text: { en: "Query vector q (example)", bn: "কোয়েরি ভেক্টর q (উদাহরণ)" } }],
    },
    {
      title: { en: "Cosine: the angle", bn: "কোসাইন: কোণ" },
      body: {
        en: "Cosine similarity is the angle between the vectors. It is scale-independent. Move the slider: B gets longer, but its angle and its cosine stay the same.",
        bn: "কোসাইন সিমিলারিটি হলো ভেক্টরদের মধ্যকার কোণ। দৈর্ঘ্য এতে ধরা হয় না। স্লাইডার সরান: B লম্বা হয়, কিন্তু তার কোণ আর কোসাইন একই থাকে।",
      },
      changed: [
        { kind: "add", text: { en: "Cosine row, ranked by angle", bn: "কোসাইন সারি, কোণ দিয়ে র‍্যাঙ্ক" } },
        { kind: "add", text: { en: "B stays first at every length", bn: "যেকোনো দৈর্ঘ্যে B প্রথম থাকে" } },
      ],
    },
    {
      title: { en: "Dot product: length counts", bn: "ডট প্রোডাক্ট: দৈর্ঘ্য ধরা হয়" },
      body: {
        en: "Dot product is the length times the cosine, so it favours large vectors. With these example numbers A beats B at 1×, and B wins once it is stretched past 1.8×.",
        bn: "ডট প্রোডাক্ট হলো দৈর্ঘ্য গুণ কোসাইন, তাই বড় ভেক্টর সুবিধা পায়। এই উদাহরণে 1×-এ A জেতে, আর B 1.8×-এর বেশি লম্বা হলে B জেতে।",
      },
      changed: [
        { kind: "add", text: { en: "Dot row: length × cosine", bn: "ডট সারি: দৈর্ঘ্য × কোসাইন" } },
        { kind: "change", text: { en: "A long B can win", bn: "লম্বা B জিততে পারে" } },
      ],
    },
    {
      title: { en: "Euclidean: straight distance", bn: "ইউক্লিডিয়ান: সরল দূরত্ব" },
      body: {
        en: "Euclidean distance is the straight line to q, so it is sensitive to length. Chroma's default space is l2. Stretch B too far and it overshoots q, so B falls back.",
        bn: "ইউক্লিডিয়ান দূরত্ব হলো q পর্যন্ত সোজা দাগ, তাই দৈর্ঘ্যে সংবেদনশীল। Chroma-র ডিফল্ট space হলো l2। B বেশি লম্বা হলে q পেরিয়ে যায়, তাই B পিছিয়ে পড়ে।",
      },
      changed: [
        { kind: "add", text: { en: "Euclid row: distance to q", bn: "ইউক্লিড সারি: q পর্যন্ত দূরত্ব" } },
        { kind: "change", text: { en: "B drops at 3×", bn: "3×-এ B নেমে যায়" } },
      ],
    },
    {
      title: { en: "Filter by metadata", bn: "মেটাডেটা দিয়ে ফিল্টার" },
      body: {
        en: "A filter such as source = returns, applied before the search, takes the top-k from the filtered set. Chunk C is out, so only A and B are ranked.",
        bn: "source = returns-এর মতো ফিল্টার সার্চের আগে চালালে top-k ফিল্টার করা সেট থেকেই আসে। চাঙ্ক C বাদ, তাই শুধু A আর B র‍্যাঙ্ক হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Filter: source = returns", bn: "ফিল্টার: source = returns" } },
        { kind: "change", text: { en: "C leaves the ranking", bn: "C র‍্যাঙ্ক থেকে বাদ" } },
      ],
    },
    {
      title: { en: "Restart and query again", bn: "রিস্টার্ট করে আবার কোয়েরি" },
      body: {
        en: "After a restart the collection should hold the same vectors and return the same neighbours for the same query. If it does not, the index was lost.",
        bn: "রিস্টার্টের পর collection-এ একই ভেক্টর থাকা আর একই কোয়েরিতে একই প্রতিবেশী ফেরত আসা উচিত। না এলে ইনডেক্স হারিয়ে গেছে।",
      },
      changed: [{ kind: "add", text: { en: "Same chunks, same ranks", bn: "একই চাঙ্ক, একই র‍্যাঙ্ক" } }],
    },
    {
      title: { en: "Match metric to model", bn: "মডেলের সাথে মেট্রিক মেলান" },
      body: {
        en: "Use the metric the model was trained for; cosine is usual for text. A wrong metric gives results that are consistent and wrong. Watch which rows disagree with cosine.",
        bn: "মডেল যে মেট্রিকে train হয়েছে সেটাই ব্যবহার করুন; টেক্সটের জন্য সাধারণত কোসাইন। ভুল মেট্রিকে ফলাফল সামঞ্জস্যপূর্ণ কিন্তু ভুল হয়। কোন সারি কোসাইনের সাথে মেলে না দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Rows that differ from cosine", bn: "কোসাইনের থেকে আলাদা সারি" } }],
    },
  ],
  learn: [
    { text: { en: "What each metric measures", bn: "প্রতিটা মেট্রিক কী মাপে" }, step: 4 },
    { text: { en: "Why length moves dot and euclid, not cosine", bn: "দৈর্ঘ্যে কেন ডট ও ইউক্লিড বদলায়, কোসাইন নয়" }, step: 3 },
    { text: { en: "What a metadata filter does", bn: "মেটাডেটা ফিল্টার কী করে" }, step: 5 },
    { text: { en: "What to test after a restart", bn: "রিস্টার্টের পর কী টেস্ট করবেন" }, step: 6 },
    { text: { en: "Why the metric must match the model", bn: "মেট্রিক কেন মডেলের সাথে মিলতে হবে" }, step: 7 },
  ],
  recap: {
    en: "Stretching one vector changes the dot and euclidean ranks but never the cosine rank. Pick the metric the model was trained for. The vectors are example numbers.",
    bn: "একটা ভেক্টর লম্বা করলে ডট আর ইউক্লিডিয়ান র‍্যাঙ্ক বদলায়, কোসাইন র‍্যাঙ্ক কখনো নয়। মডেল যে মেট্রিকে train হয়েছে সেটা বেছে নিন। ভেক্টরগুলো উদাহরণ সংখ্যা।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the chunk-size visual. The table values are the page's illustrative numbers. */
export const DEF: VisualDef = {
  id: "chunk-size-tradeoff",
  title: { en: "Chunk size trades precision for recall", bn: "চাঙ্কের আকারে precision আর recall-এর বিনিময়" },
  promise: {
    en: "Switch the chunk size and watch precision fall as recall rises.",
    bn: "চাঙ্কের আকার বদলান আর দেখুন recall বাড়লে precision কমে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Cut the document", bn: "ডকুমেন্ট কাটুন" },
      body: {
        en: "A chunk is a piece of a document that gets embedded and stored. The retriever sees only chunks. Here a 1000-token document is cut into chunks of 200 (example numbers).",
        bn: "চাঙ্ক হলো ডকুমেন্টের একটা অংশ, যা embed করে রাখা হয়। retriever শুধু চাঙ্ক দেখে। এখানে 1000 টোকেনের ডকুমেন্ট 200-এর চাঙ্কে কাটা (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Document cut into chunks", bn: "ডকুমেন্ট চাঙ্কে কাটা" } }],
    },
    {
      title: { en: "Embed and store", bn: "embed করে রাখুন" },
      body: {
        en: "The embedding model turns each chunk into a vector. The vectors go into the store. From now on the document exists only as chunks.",
        bn: "embedding model প্রতিটা চাঙ্ককে একটা vector বানায়। vector-গুলো স্টোরে যায়। এখন থেকে ডকুমেন্ট শুধু চাঙ্ক হিসেবে আছে।",
      },
      changed: [{ kind: "add", text: { en: "Store holds the chunks", bn: "স্টোরে আছে চাঙ্কগুলো" } }],
    },
    {
      title: { en: "Ask a question", bn: "প্রশ্ন করুন" },
      body: {
        en: "The question is embedded the same way. The store returns the top k closest chunks. Here k is 5, as in the page's code.",
        bn: "প্রশ্নটাও একই ভাবে embed হয়। স্টোর সবচেয়ে কাছের top k চাঙ্ক ফেরত দেয়। পেজের কোডের মতো এখানে k হলো 5।",
      },
      changed: [{ kind: "add", text: { en: "Query returns top k", bn: "প্রশ্নে top k ফেরে" } }],
    },
    {
      title: { en: "Mark the ground truth", bn: "ground truth চিহ্নিত করুন" },
      body: {
        en: "The ground truth is the chunk ids that should answer the question. You must read the corpus to decide. Here the answer is one sentence, and the green chunks hold it.",
        bn: "ground truth হলো সেই chunk id, যা প্রশ্নের উত্তর দেওয়া উচিত। corpus পড়ে ঠিক করতে হয়। এখানে উত্তর একটা বাক্য, আর সবুজ চাঙ্কগুলোতে সেটা আছে।",
      },
      changed: [{ kind: "add", text: { en: "Green chunks are relevant", bn: "সবুজ চাঙ্কগুলো প্রাসঙ্গিক" } }],
    },
    {
      title: { en: "Measure the result", bn: "ফল মাপুন" },
      body: {
        en: "Precision@k is the share of retrieved chunks that are relevant. Recall@k is the share of relevant chunks that came back. Small chunks are precise. The values are the page's illustrative table.",
        bn: "Precision@k হলো ফেরত আসা চাঙ্কের কতটা প্রাসঙ্গিক। Recall@k হলো প্রাসঙ্গিক চাঙ্কের কতটা ফিরেছে। ছোট চাঙ্ক নিখুঁত। মানগুলো পেজের দৃষ্টান্ত টেবিলের।",
      },
      changed: [{ kind: "add", text: { en: "Precision and recall bars", bn: "প্রিসিশন ও রিকল বার" } }],
    },
    {
      title: { en: "Bigger chunks, more recall", bn: "বড় চাঙ্ক, বেশি রিকল" },
      body: {
        en: "Switch the size. Bigger chunks raise recall and lower precision. That is the trade. Which side you want depends on whether questions are specific or broad.",
        bn: "আকার বদলান। বড় চাঙ্ক recall বাড়ায় আর precision কমায়। এটাই trade। কোন দিক চাই, তা নির্ভর করে প্রশ্ন নির্দিষ্ট না বিস্তৃত তার ওপর।",
      },
      changed: [{ kind: "add", text: { en: "Dashed bars: the other size", bn: "ড্যাশ বার: অন্য আকার" } }],
    },
    {
      title: { en: "Add overlap", bn: "ওভারল্যাপ যোগ করুন" },
      body: {
        en: "Overlap shares tokens between neighbours, so a sentence on a boundary is not lost. The cost is duplicated tokens. In the table, recall rises and precision dips a little.",
        bn: "ওভারল্যাপে পাশের চাঙ্ক কিছু টোকেন ভাগ করে, তাই সীমানার বাক্য হারায় না। দাম হলো duplicate টোকেন। টেবিলে recall বাড়ে, precision সামান্য কমে।",
      },
      changed: [{ kind: "change", text: { en: "Chunks overlap on the strip", bn: "স্ট্রিপে চাঙ্ক ওভারল্যাপ করে" } }, { kind: "add", text: { en: "Sentence kept whole", bn: "বাক্য আস্ত থাকে" } }],
    },
    {
      title: { en: "Run the sweep", bn: "sweep চালান" },
      body: {
        en: "Compare every row, not one. nDCG, which also counts position, is best at size 200 with overlap 50. A regression test keeps the chosen strategy from drifting.",
        bn: "একটা নয়, সব সারি তুলনা করুন। nDCG অবস্থানও গণনা করে; আকার 200 ও overlap 50-এ সেটা সেরা। regression টেস্ট নির্বাচিত strategy-কে সরতে দেয় না।",
      },
      changed: [{ kind: "add", text: { en: "nDCG bar and best mark", bn: "nDCG বার ও সেরা চিহ্ন" } }],
    },
  ],
  learn: [
    { text: { en: "Why a chunk is what you retrieve", bn: "কেন চাঙ্কই retrieve হয়" }, step: 0 },
    { text: { en: "What precision@k and recall@k measure", bn: "precision@k ও recall@k কী মাপে" }, step: 4 },
    { text: { en: "Why bigger chunks trade precision for recall", bn: "কেন বড় চাঙ্কে precision দিয়ে recall কেনা হয়" }, step: 5 },
    { text: { en: "How overlap saves a boundary sentence", bn: "ওভারল্যাপ কীভাবে সীমানার বাক্য বাঁচায়" }, step: 6 },
    { text: { en: "Why you compare a sweep, not one run", bn: "কেন একটা নয়, পুরো sweep তুলনা করবেন" }, step: 7 },
  ],
  recap: {
    en: "Bigger chunks raise recall and lower precision. Overlap keeps a sentence on a boundary. Test with a sweep of the table, not one run. The numbers are the page's illustrative ones.",
    bn: "বড় চাঙ্ক recall বাড়ায় আর precision কমায়। ওভারল্যাপ সীমানার বাক্য রাখে। একটা রান নয়, টেবিলের পুরো sweep দিয়ে টেস্ট করুন। সংখ্যাগুলো পেজের দৃষ্টান্ত সংখ্যা।",
  },
};

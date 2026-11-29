import type { VisualDef } from "./defs.ts";

/** The text of the "retrieve, then answer" visual. Chunk counts and scores are example numbers. */
export const DEF: VisualDef = {
  id: "rag-retrieval-vs-answer",
  title: { en: "Index once, then retrieve and answer", bn: "একবার index, তারপর খোঁজা আর উত্তর" },
  promise: {
    en: "See a question find its chunks, and see why a wrong answer can come from search or from the model.",
    bn: "একটা প্রশ্ন কীভাবে তার chunk খুঁজে পায় দেখুন, আর দেখুন ভুল উত্তর কেন খোঁজা থেকে বা মডেল থেকে আসতে পারে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Split docs into chunks", bn: "ডকুমেন্ট চাঙ্কে ভাগ" },
      body: {
        en: "Index once: split each document into small pieces, called chunks. Here, example numbers: 8 chunks. Nothing is searchable yet.",
        bn: "একবার index করুন: প্রতিটা ডকুমেন্টকে ছোট টুকরো (chunk) করুন। এখানে উদাহরণ সংখ্যা: 8টা chunk। এখনো কিছু খোঁজা যায় না।",
      },
      changed: [{ kind: "add", text: { en: "8 chunks (example)", bn: "8টা chunk (উদাহরণ)" } }],
    },
    {
      title: { en: "Embed and store", bn: "embed করে রাখুন" },
      body: {
        en: "Each chunk becomes an embedding: a list of numbers for the text. Similar meaning gets similar numbers. The vectors go into a vector store, such as pgvector.",
        bn: "প্রতিটা chunk একটা embedding হয়: টেক্সটের সংখ্যার তালিকা। একই মানে কাছাকাছি সংখ্যা। vector গুলো vector store-এ যায়, যেমন pgvector।",
      },
      changed: [{ kind: "add", text: { en: "Embeddings in a vector store", bn: "vector store-এ embedding" } }],
    },
    {
      title: { en: "Question becomes embedding", bn: "প্রশ্ন হয় embedding" },
      body: {
        en: "Now a question comes in. Turn it into an embedding too, with the same kind of numbers as the chunks. The embedding call marks it as a query.",
        bn: "এবার একটা প্রশ্ন এলো। সেটাকেও embedding বানান, chunk-এর মতো একই ধরনের সংখ্যায়। embedding কলে এটাকে query বলে চিহ্নিত করা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Question as an embedding", bn: "embedding হিসেবে প্রশ্ন" } }],
    },
    {
      title: { en: "Nearest chunks found", bn: "কাছের চাঙ্ক মেলে" },
      body: {
        en: "A nearest neighbor search picks the top-k closest chunks. Move the slider: a low k can miss a needed chunk, so context recall drops. Example numbers.",
        bn: "nearest neighbor search সবচেয়ে কাছের top-k chunk বাছে। স্লাইডার সরান: k কম হলে দরকারি chunk বাদ পড়তে পারে, তাই context recall কমে। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Top-k chunks, ranked", bn: "র‍্যাংক করা top-k chunk" } }, { kind: "add", text: { en: "Context recall", bn: "context recall (কনটেক্সট রিকল)" } }],
    },
    {
      title: { en: "Model answers, with citations", bn: "মডেল উত্তর দেয়, সূত্রসহ" },
      body: {
        en: "The top chunks and the question go to the model. It answers and cites the passages it used. Faithfulness scores the answer from 0 to 1. Its values here are examples.",
        bn: "সেরা chunk আর প্রশ্ন মডেলের কাছে যায়। সে উত্তর দেয় আর যে অংশ ব্যবহার করেছে তা cite করে। faithfulness উত্তরকে 0 থেকে 1 স্কোর দেয়। এখানকার মান উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Answer with a citation", bn: "citation-সহ উত্তর" } }, { kind: "add", text: { en: "Faithfulness, 0 to 1", bn: "faithfulness, 0 থেকে 1" } }],
    },
    {
      title: { en: "Test search and answer apart", bn: "খোঁজা আর উত্তর আলাদা টেস্ট" },
      body: {
        en: "A RAG answer can fail in two places. Context recall checks the search. Faithfulness checks the answer. Two numbers tell you which part broke. Try other k values.",
        bn: "RAG উত্তর দুই জায়গায় ভুল হতে পারে। context recall খোঁজা যাচাই করে। faithfulness উত্তর যাচাই করে। দুটো সংখ্যা বলে কোন অংশ ভেঙেছে। অন্য k দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Which part broke: search or answer", bn: "কোন অংশ ভেঙেছে: খোঁজা না উত্তর" } }],
    },
    {
      title: { en: "Break it: not in docs", bn: "ভাঙুন: ডকুমেন্টে নেই" },
      body: {
        en: "Ask a question the documents do not answer. Search still returns the nearest chunks, but none is right, so the model may make claims up. Example faithfulness: 0.4.",
        bn: "এমন প্রশ্ন করুন যার উত্তর ডকুমেন্টে নেই। খোঁজা তবু কাছের chunk দেয়, কিন্তু একটাও ঠিক নয়, তাই মডেল দাবি বানাতে পারে। উদাহরণ faithfulness: 0.4।",
      },
      changed: [{ kind: "change", text: { en: "No chunk answers the question", bn: "কোনো chunk প্রশ্নের উত্তর দেয় না" } }, { kind: "change", text: { en: "Faithfulness falls to 0.4", bn: "faithfulness নামে 0.4-এ" } }],
    },
  ],
  learn: [
    { text: { en: "The index step and the answer step", bn: "index ধাপ আর উত্তরের ধাপ" }, step: 1 },
    { text: { en: "How a question finds its chunks", bn: "প্রশ্ন কীভাবে তার chunk খোঁজে" }, step: 3 },
    { text: { en: "What context recall and faithfulness measure", bn: "context recall আর faithfulness কী মাপে" }, step: 4 },
    { text: { en: "How to tell a search fault from an answer fault", bn: "খোঁজার ভুল আর উত্তরের ভুল আলাদা করা" }, step: 5 },
    { text: { en: "Why to test a “not in the documents” question", bn: "“ডকুমেন্টে নেই” প্রশ্ন কেন টেস্ট করবেন" }, step: 6 },
  ],
  recap: {
    en: "Index once, then for each question retrieve and answer. Test the two parts apart: context recall for the search, faithfulness for the answer. The numbers are examples.",
    bn: "একবার index করুন, তারপর প্রতিটা প্রশ্নে খুঁজুন আর উত্তর দিন। দুই অংশ আলাদা টেস্ট করুন: খোঁজার জন্য context recall, উত্তরের জন্য faithfulness। সংখ্যাগুলো উদাহরণ।",
  },
};

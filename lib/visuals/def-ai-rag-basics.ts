import type { VisualDef } from "./defs.ts";

/** The text of the RAG basics visual. */
export const DEF: VisualDef = {
  id: "ai-rag-basics",
  title: { en: "Retrieve, then generate", bn: "আগে খুঁজুন, তারপর উত্তর" },
  promise: {
    en: "Ask a question of a 900-page handbook and watch the index, the search, and the prompt that reaches the model.",
    bn: "৯০০ পৃষ্ঠার একটা হ্যান্ডবুকে প্রশ্ন করুন আর দেখুন ইনডেক্স, সার্চ এবং মডেলের কাছে পৌঁছানো প্রম্পট।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Index: chunk and embed", bn: "ইনডেক্স: চাঙ্ক ও এমবেড" },
      body: {
        en: "The handbook has 900 pages. That is too big to put in the prompt, so the team splits it into chunks, makes an embedding of each, and stores them in a vector database.",
        bn: "হ্যান্ডবুক ৯০০ পৃষ্ঠার। প্রম্পটে দেওয়ার জন্য এটা বেশি বড়, তাই টিম এটাকে চাঙ্কে ভাগ করে, প্রতিটার এমবেডিং বানায় আর ভেক্টর ডেটাবেসে রাখে।",
      },
      changed: [{ kind: "add", text: { en: "Handbook split into chunks", bn: "হ্যান্ডবুক চাঙ্কে ভাগ হলো" } }, { kind: "add", text: { en: "Embeddings in a vector database", bn: "ভেক্টর ডেটাবেসে এমবেডিং" } }],
    },
    {
      title: { en: "Question arrives", bn: "প্রশ্ন আসে" },
      body: {
        en: "An employee asks about the “WFH-2” rule. The app turns the question into an embedding. The chunk count and ranks here are example numbers.",
        bn: "একজন কর্মী “WFH-2” নিয়ম নিয়ে জিজ্ঞেস করেন। অ্যাপ প্রশ্নটাকে এমবেডিং-এ রূপ দেয়। এখানকার চাঙ্ক সংখ্যা ও র‍্যাঙ্ক নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Question: WFH-2 rule?", bn: "প্রশ্ন: WFH-2 নিয়ম?" } }],
    },
    {
      title: { en: "Retrieve by meaning", bn: "অর্থ দিয়ে খুঁজুন" },
      body: {
        en: "The vector search ranks the chunks by similarity of meaning. The top 5 are added to the prompt. The rest are left out. The ranks are example numbers.",
        bn: "ভেক্টর সার্চ অর্থের মিল দিয়ে চাঙ্কগুলোকে র‍্যাঙ্ক করে। প্রথম ৫টা প্রম্পটে যোগ হয়। বাকিগুলো বাদ থাকে। র‍্যাঙ্কগুলো নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Chunks ranked, top 5 kept", bn: "চাঙ্ক র‍্যাঙ্ক হলো, প্রথম ৫টা থাকে" } }],
    },
    {
      title: { en: "Exact code misses", bn: "হুবহু কোড মিস হয়" },
      body: {
        en: "Embeddings find similar meaning, but they can miss an exact code. In this example the WFH-2 chunk is at rank 8, outside the top 5, so the model never sees it.",
        bn: "এমবেডিং কাছাকাছি অর্থ খুঁজে পায়, কিন্তু হুবহু কোড মিস করতে পারে। এই উদাহরণে WFH-2 চাঙ্কটা ৮ নম্বরে, প্রথম ৫টার বাইরে, তাই মডেল সেটা দেখে না।",
      },
      changed: [{ kind: "add", text: { en: "WFH-2 chunk at rank 8", bn: "WFH-2 চাঙ্ক ৮ নম্বরে" } }, { kind: "change", text: { en: "The model gets no WFH-2 chunk", bn: "মডেল WFH-2 চাঙ্ক পায় না" } }],
    },
    {
      title: { en: "BM25 catches WFH-2", bn: "BM25 WFH-2 ধরে" },
      body: {
        en: "BM25 matches exact words. Switch it on: the results of both searches are merged, and the WFH-2 chunk moves to rank 1. Now it is inside the top 5.",
        bn: "BM25 হুবহু শব্দ মেলায়। সুইচ দিয়ে চালু করুন: দুই সার্চের ফল মেলানো হয় আর WFH-2 চাঙ্ক ১ নম্বরে উঠে আসে। এখন সেটা প্রথম ৫টার মধ্যে।",
      },
      changed: [{ kind: "add", text: { en: "BM25 added to the search", bn: "সার্চে BM25 যোগ হলো" } }, { kind: "change", text: { en: "WFH-2 chunk moves to rank 1", bn: "WFH-2 চাঙ্ক ১ নম্বরে" } }],
    },
    {
      title: { en: "Chunk loses its heading", bn: "চাঙ্ক হেডিং হারায়" },
      body: {
        en: "A chunk says “Employees get 20 days”. The heading “contractors” is in the chunk before it. Contextual Retrieval adds a short context of 50 to 100 tokens to each chunk.",
        bn: "একটা চাঙ্ক বলে “Employees get 20 days”। “contractors” হেডিংটা আগের চাঙ্কে। Contextual Retrieval প্রতিটা চাঙ্কে ৫০ থেকে ১০০ টোকেনের একটা ছোট প্রসঙ্গ যোগ করে।",
      },
      changed: [{ kind: "add", text: { en: "Context of 50 to 100 tokens", bn: "৫০ থেকে ১০০ টোকেনের প্রসঙ্গ" } }],
    },
    {
      title: { en: "Model answers from chunks", bn: "মডেল চাঙ্ক থেকে উত্তর দেয়" },
      body: {
        en: "The prompt holds the instructions, the chunks, and the question. The model answers from the chunks. With BM25 off it has no WFH-2 chunk. With BM25 on it does.",
        bn: "প্রম্পটে থাকে নির্দেশনা, চাঙ্ক আর প্রশ্ন। মডেল চাঙ্ক থেকে উত্তর দেয়। BM25 বন্ধ থাকলে তার কাছে WFH-2 চাঙ্ক নেই। চালু থাকলে আছে।",
      },
      changed: [{ kind: "add", text: { en: "Prompt: chunks and question", bn: "প্রম্পট: চাঙ্ক ও প্রশ্ন" } }, { kind: "change", text: { en: "Answer depends on the chunks", bn: "উত্তর চাঙ্কের ওপর নির্ভর করে" } }],
    },
    {
      title: { en: "Break it: no answer exists", bn: "ভাঙুন: উত্তর নেই" },
      body: {
        en: "The handbook does not answer this question. Without a rule, the bot may invent an answer. With “If the documents do not contain the answer, say so”, it says “I don’t know”.",
        bn: "হ্যান্ডবুকে এই প্রশ্নের উত্তর নেই। নিয়ম না থাকলে বট উত্তর বানাতে পারে। “If the documents do not contain the answer, say so” থাকলে সে “I don’t know” বলে।",
      },
      changed: [{ kind: "add", text: { en: "Question the handbook cannot answer", bn: "হ্যান্ডবুক যার উত্তর দিতে পারে না" } }, { kind: "change", text: { en: "Model says “I don’t know”", bn: "মডেল বলে “I don’t know”" } }],
    },
  ],
  learn: [
    { text: { en: "Why a big handbook needs retrieval", bn: "বড় হ্যান্ডবুকে কেন খোঁজা লাগে" }, step: 0 },
    { text: { en: "What the top 5 chunks are", bn: "প্রথম ৫টা চাঙ্ক কী" }, step: 2 },
    { text: { en: "Why exact codes can miss", bn: "হুবহু কোড কেন মিস হয়" }, step: 3 },
    { text: { en: "What BM25 adds", bn: "BM25 কী যোগ করে" }, step: 4 },
    { text: { en: "Why a chunk needs context", bn: "চাঙ্কের কেন প্রসঙ্গ লাগে" }, step: 5 },
  ],
  recap: {
    en: "RAG indexes chunks, retrieves the top ones, and gives them to the model. Vector search can miss an exact code like WFH-2; BM25 catches it. The ranks here are example numbers.",
    bn: "RAG চাঙ্ক ইনডেক্স করে, সেরাগুলো খুঁজে আনে আর মডেলকে দেয়। ভেক্টর সার্চ WFH-2-এর মতো হুবহু কোড মিস করতে পারে; BM25 সেটা ধরে। এখানকার র‍্যাঙ্কগুলো নমুনা সংখ্যা।",
  },
};

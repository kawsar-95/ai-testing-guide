import type { VisualDef } from "./defs.ts";

/** The text of the RAG failure-triage visual. The 3 relevant chunks and 150 tokens a chunk are example numbers. */
export const DEF: VisualDef = {
  id: "rag-failure-triage",
  title: { en: "Where did the RAG answer go wrong?", bn: "RAG-এর উত্তর কোথায় ভুল হলো?" },
  promise: {
    en: "Walk four yes/no questions to find which of four failure modes broke the answer, with live precision and recall.",
    bn: "চারটা হ্যাঁ/না প্রশ্নের পথে হেঁটে দেখুন চার ব্যর্থতার কোনটা উত্তর ভেঙেছে, সাথে লাইভ precision ও recall।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Ask, then retrieve", bn: "প্রশ্ন করুন, খুঁজুন" },
      body: {
        en: "A question goes to the retriever. It returns k passages, here k = 5. They are not scored yet. Each chunk is 150 tokens (example numbers).",
        bn: "প্রশ্ন যায় retriever-এর কাছে। সে k-টা অংশ ফেরত দেয়, এখানে k = 5। এখনো স্কোর হয়নি। প্রতিটি chunk 150 টোকেন (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Retriever returns k = 5 chunks", bn: "retriever দেয় k = 5 chunk" } }],
    },
    {
      title: { en: "Score the chunks", bn: "chunk-এর স্কোর দিন" },
      body: {
        en: "Compare the found ids with the labelled ids. Precision@k is relevant found over k. Recall@k is relevant found over all relevant. Try each failure with the buttons (3 relevant chunks is an example).",
        bn: "পাওয়া id-কে লেবেল করা id-র সাথে মেলান। Precision@k মানে প্রাসঙ্গিক পাওয়া ÷ k। Recall@k মানে প্রাসঙ্গিক পাওয়া ÷ সব প্রাসঙ্গিক। বোতাম দিয়ে প্রতিটি ব্যর্থতা দেখুন (3টা প্রাসঙ্গিক chunk নমুনা)।",
      },
      changed: [{ kind: "add", text: { en: "Chunks coloured, precision and recall", bn: "chunk-এ রং, precision ও recall" } }],
    },
    {
      title: { en: "Q1: right passage found?", bn: "Q1: সঠিক অংশ পাওয়া গেছে?" },
      body: {
        en: "Was the right passage retrieved? If no, it is a retrieval failure. Fix the retriever. Nothing after this matters until the passage is found.",
        bn: "সঠিক অংশ কি retrieve হয়েছে? না হলে এটা retrieval failure। retriever ঠিক করুন। অংশ না পাওয়া পর্যন্ত পরের কিছুই কাজে লাগে না।",
      },
      changed: [{ kind: "add", text: { en: "Q1 asked; “no” = retrieval failure", bn: "Q1; “না” মানে retrieval failure" } }],
    },
    {
      title: { en: "Q2: in the prompt?", bn: "Q2: prompt-এ আছে?" },
      body: {
        en: "The passage was found. Was it in the prompt? If no, it is a context mismatch. Fix the prompt builder. The retriever did its job.",
        bn: "অংশ পাওয়া গেছে। এটা কি prompt-এ আছে? না হলে এটা context mismatch। prompt builder ঠিক করুন। retriever নিজের কাজ করেছে।",
      },
      changed: [{ kind: "add", text: { en: "Q2 asked; “no” = context mismatch", bn: "Q2; “না” মানে context mismatch" } }],
    },
    {
      title: { en: "Q3: answer matches?", bn: "Q3: উত্তর মেলে?" },
      body: {
        en: "The passage is in the prompt. Does the answer match it? If no, it is a generation failure. The answer ignored the passage. Fix the prompt and the model.",
        bn: "অংশ prompt-এ আছে। উত্তর কি তার সাথে মেলে? না হলে এটা generation failure। উত্তর অংশটা উপেক্ষা করেছে। prompt আর model ঠিক করুন।",
      },
      changed: [{ kind: "add", text: { en: "Q3 asked; “no” = generation failure", bn: "Q3; “না” মানে generation failure" } }],
    },
    {
      title: { en: "Q4: any passage has it?", bn: "Q4: কোনো অংশে আছে?" },
      body: {
        en: "Did any passage contain the answer at all? If no, it is a retrieval gap. The fix is in the knowledge base. It is often misfiled as a model bug.",
        bn: "কোনো অংশে কি উত্তরটা আদৌ আছে? না থাকলে এটা retrieval gap। সমাধান knowledge base-এ। এটাকে প্রায়ই ভুল করে model-এর বাগ ধরা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Q4 asked; “no” = retrieval gap", bn: "Q4; “না” মানে retrieval gap" } }],
    },
    {
      title: { en: "The gap: model invents", bn: "ফাঁক: model বানায়" },
      body: {
        en: "When no passage has the answer, the right reply is “I don't know”. The common reply comes from the model's memory. Always keep a test for a question the base cannot answer.",
        bn: "কোনো অংশে উত্তর না থাকলে সঠিক উত্তর “জানি না”। সাধারণ উত্তর আসে model-এর memory থেকে। জানা-নেই এমন প্রশ্নের জন্য সবসময় একটা টেস্ট রাখুন।",
      },
      changed: [{ kind: "add", text: { en: "Right reply: “I don't know”", bn: "সঠিক উত্তর: “জানি না”" } }],
    },
    {
      title: { en: "Check the token cost", bn: "টোকেন খরচ দেখুন" },
      body: {
        en: "Long or many chunks inflate the tokens on every call. The page's test asserts under 800 tokens. Here 5 chunks of 150 tokens use 750 (example numbers).",
        bn: "লম্বা বা অনেক chunk প্রতিটি call-এ টোকেন বাড়ায়। পেজের টেস্ট বলে 800 টোকেনের নিচে থাকতে হবে। এখানে 150 টোকেনের 5টা chunk নেয় 750 (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Prompt tokens against the 800 limit", bn: "800 সীমার বিপরীতে প্রম্পট টোকেন" } }],
    },
  ],
  learn: [
    { text: { en: "What precision@k and recall@k measure", bn: "precision@k ও recall@k কী মাপে" }, step: 1 },
    { text: { en: "The four triage questions, in order", bn: "চারটা triage প্রশ্ন, ক্রমানুসারে" }, step: 4 },
    { text: { en: "Why the first “no” names the fix", bn: "প্রথম “না” কেন সমাধান বলে দেয়" }, step: 2 },
    { text: { en: "Why a retrieval gap is not a model bug", bn: "retrieval gap কেন model-এর বাগ নয়" }, step: 5 },
    { text: { en: "Why chunk size is a cost test", bn: "chunk-এর আকার কেন খরচের টেস্ট" }, step: 7 },
  ],
  recap: {
    en: "Ask the four questions in order. The first “no” tells you what to fix: retriever, prompt builder, prompt and model, or knowledge base. The chunk and token numbers are examples.",
    bn: "চারটা প্রশ্ন ক্রমানুসারে করুন। প্রথম “না” বলে দেয় কী ঠিক করবেন: retriever, prompt builder, prompt ও model, অথবা knowledge base। chunk ও টোকেনের সংখ্যা নমুনা।",
  },
};

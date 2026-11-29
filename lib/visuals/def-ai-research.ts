import type { VisualDef } from "./defs.ts";

/** The text of the AI research visual. The counts are example numbers, not facts of any tool. */
export const DEF: VisualDef = {
  id: "ai-research",
  title: { en: "A search loop with a use cap", bn: "use cap-সহ একটা সার্চ লুপ" },
  promise: {
    en: "Watch the model search, read, search again, and stop at max_uses. Move the cap and see the gap.",
    bn: "মডেলকে সার্চ করতে, পড়তে, আবার সার্চ করতে আর max_uses-এ থামতে দেখুন। সীমা সরিয়ে ফাঁকটা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Ask a question", bn: "একটা প্রশ্ন করুন" },
      body: {
        en: "You ask a question that needs current facts. In this example, it has 3 key facts. These are example numbers, not from the page.",
        bn: "আপনি এমন একটা প্রশ্ন করেন যার জন্য বর্তমান তথ্য দরকার। এই উদাহরণে তাতে 3টা মূল তথ্য আছে। এগুলো উদাহরণের সংখ্যা, পেজের নয়।",
      },
      changed: [{ kind: "add", text: { en: "Your question, 3 key facts", bn: "আপনার প্রশ্ন, 3টা মূল তথ্য" } }],
    },
    {
      title: { en: "Model writes a query", bn: "মডেল কোয়েরি লেখে" },
      body: {
        en: "The model decides when to search. It writes a search query, and the API runs the search. The cap max_uses limits how many searches one turn can use.",
        bn: "মডেল ঠিক করে কখন সার্চ করবে। সে একটা search query লেখে, আর API সার্চটা চালায়। max_uses সীমা ঠিক করে এক turn-এ কয়টা সার্চ চলবে।",
      },
      changed: [{ kind: "add", text: { en: "Query 1, cap max_uses", bn: "কোয়েরি 1, সীমা max_uses" } }],
    },
    {
      title: { en: "Search returns pages", bn: "সার্চ পেজ ফেরত দেয়" },
      body: {
        en: "The search engine returns pages. Here it returns 2 pages for each search (an example number). Each result has a page_age field.",
        bn: "search engine পেজ ফেরত দেয়। এখানে প্রতি সার্চে 2টা পেজ আসে (উদাহরণের সংখ্যা)। প্রতিটা result-এ page_age field থাকে।",
      },
      changed: [{ kind: "add", text: { en: "2 pages from search 1", bn: "সার্চ 1 থেকে 2টা পেজ" } }],
    },
    {
      title: { en: "Model reads, needs more", bn: "মডেল পড়ে, আরও চায়" },
      body: {
        en: "The model reads the pages. One key fact is covered, but the question has more. So it will search again.",
        bn: "মডেল পেজগুলো পড়ে। একটা মূল তথ্য পাওয়া গেছে, কিন্তু প্রশ্নে আরও আছে। তাই সে আবার সার্চ করবে।",
      },
      changed: [{ kind: "change", text: { en: "1 of 3 facts covered", bn: "3টার মধ্যে 1টা তথ্য পাওয়া" } }],
    },
    {
      title: { en: "Search again", bn: "আবার সার্চ" },
      body: {
        en: "The model writes query 2. This can happen several times in one request. Each search builds on what the last one found.",
        bn: "মডেল কোয়েরি 2 লেখে। এক request-এ এটা কয়েকবার হতে পারে। প্রতিটা সার্চ আগেরটার পাওয়া তথ্যের ওপর দাঁড়ায়।",
      },
      changed: [{ kind: "add", text: { en: "Query 2, 2 more pages", bn: "কোয়েরি 2, আরও 2টা পেজ" } }],
    },
    {
      title: { en: "The loop stops", bn: "লুপ থেমে যায়" },
      body: {
        en: "The loop ends when the question is covered, or when max_uses is reached. With a cap below 3, the third search never runs, and a gap stays.",
        bn: "প্রশ্নের উত্তর পূর্ণ হলে, বা max_uses-এ পৌঁছালে লুপ শেষ হয়। সীমা 3-এর কম হলে তৃতীয় সার্চ চলে না, আর একটা ফাঁক থেকে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Searches stop at the cap", bn: "সীমায় সার্চ থামে" } }],
    },
    {
      title: { en: "Answer with citations", bn: "citation-সহ উত্তর" },
      body: {
        en: "Claude gives the answer with cited sources. Citations are always on for this tool. Here the model cites the first page of each search. A short answer may miss key facts.",
        bn: "Claude cite করা সোর্সসহ উত্তর দেয়। এই টুলে citation সবসময় চালু থাকে। এখানে মডেল প্রতি সার্চের প্রথম পেজ cite করে। ছোট উত্তরে মূল তথ্য বাদ পড়তে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Cited pages, key facts count", bn: "উদ্ধৃত পেজ, মূল তথ্যের সংখ্যা" } }],
    },
    {
      title: { en: "Hidden instruction", bn: "লুকানো নির্দেশনা" },
      body: {
        en: "A page is data, but it can hide instructions. Here a cited page does. Treat every search result as untrusted input, and open each cite. More searches means more exposure.",
        bn: "একটা পেজ ডেটা, কিন্তু তাতে নির্দেশনা লুকানো থাকতে পারে। এখানে একটা cite করা পেজে আছে। প্রতিটা search result অবিশ্বস্ত ইনপুট ধরুন, আর প্রতিটা cite খুলুন। সার্চ যত বেশি, ঝুঁকি তত বেশি।",
      },
      changed: [{ kind: "add", text: { en: "Poisoned page, flagged", bn: "বিষাক্ত পেজ, চিহ্নিত" } }, { kind: "change", text: { en: "You check each cite", bn: "আপনি প্রতিটা cite যাচাই করেন" } }],
    },
  ],
  learn: [
    { text: { en: "The search loop, step by step", bn: "সার্চ লুপ, ধাপে ধাপে" }, step: 4 },
    { text: { en: "What max_uses caps", bn: "max_uses কী সীমিত করে" }, step: 5 },
    { text: { en: "Why a low cap leaves a gap", bn: "কম সীমা কেন ফাঁক রাখে" }, step: 6 },
    { text: { en: "Why a search result is untrusted input", bn: "search result কেন অবিশ্বস্ত ইনপুট" }, step: 7 },
  ],
  recap: {
    en: "max_uses caps the searches in a turn. A low cap leaves a gap in the answer, and a high cap shows the model more pages, so more risk of a hidden instruction. Open every cite. The counts are examples.",
    bn: "max_uses এক turn-এ সার্চের সংখ্যা সীমিত করে। কম সীমা উত্তরে ফাঁক রাখে, আর বেশি সীমা মডেলকে বেশি পেজ দেখায়, তাই লুকানো নির্দেশনার ঝুঁকি বাড়ে। প্রতিটা cite খুলুন। সংখ্যাগুলো উদাহরণ।",
  },
};

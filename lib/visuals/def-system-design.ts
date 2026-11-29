import type { VisualDef } from "./defs.ts";

/** The text of the System Design visual. The traffic, hit rate and limit are example numbers; the 50% batch price is from the page. */
export const DEF: VisualDef = {
  id: "system-design",
  title: { en: "A request meets the router, then overload", bn: "একটা অনুরোধ router-এ পৌঁছায়, তারপর ওভারলোড" },
  promise: {
    en: "Push traffic up and watch the design fall back from full RAG to a degraded answer to plain errors.",
    bn: "ট্রাফিক বাড়ান আর দেখুন ডিজাইন পূর্ণ RAG থেকে degraded উত্তরে, তারপর সাধারণ এররে নেমে আসে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Request enters the API", bn: "অনুরোধ API-তে ঢোকে" },
      body: {
        en: "The user calls the API. It checks the rate limit and the login, and it logs the request. Traffic here is an example: 60 requests a minute.",
        bn: "ব্যবহারকারী API কল করেন। API রেট লিমিট আর লগইন চেক করে, আর অনুরোধ লগ করে। এখানকার ট্রাফিক একটা উদাহরণ: প্রতি মিনিটে 60টা অনুরোধ।",
      },
      changed: [{ kind: "add", text: { en: "API: limit, auth, log", bn: "API: লিমিট, auth, লগ" } }],
    },
    {
      title: { en: "Easy ones go to cache", bn: "সহজগুলো ক্যাশে যায়" },
      body: {
        en: "The router is a cheap model or simple rules. It sends easy questions to a cached FAQ answer. In this example numbers, 60% are FAQ.",
        bn: "router হলো একটা সস্তা মডেল বা সহজ নিয়ম। সে সহজ প্রশ্ন পাঠায় ক্যাশ করা FAQ উত্তরে। এই উদাহরণের সংখ্যায় 60% প্রশ্ন FAQ।",
      },
      changed: [{ kind: "add", text: { en: "Router and FAQ cache", bn: "router আর FAQ ক্যাশ" } }, { kind: "add", text: { en: "Cache hit rate 60%", bn: "ক্যাশ হিট হার 60%" } }],
    },
    {
      title: { en: "Hard ones take RAG", bn: "কঠিনগুলো RAG পথে" },
      body: {
        en: "Other questions take the RAG path: retrieve, rerank, ask the LLM, check the answer. Only these calls reach the model, so only they use the limit.",
        bn: "অন্য প্রশ্ন যায় RAG পথে: খোঁজা, সাজানো, LLM-কে জিজ্ঞেস করা, উত্তর চেক করা। শুধু এই কলগুলো মডেলে পৌঁছায়, তাই শুধু এগুলোই সীমা খরচ করে।",
      },
      changed: [{ kind: "add", text: { en: "RAG path: model calls", bn: "RAG পথ: মডেল কল" } }],
    },
    {
      title: { en: "Nightly jobs use batch", bn: "রাতের জব ব্যাচে" },
      body: {
        en: "Work that needs no instant answer, such as nightly evals, uses the batch API. It charges 50% of the standard price. It stays off the live path.",
        bn: "যে কাজে সঙ্গে সঙ্গে উত্তর লাগে না, যেমন রাতের eval, সেটা batch API ব্যবহার করে। এটা স্বাভাবিক দামের 50% নেয়। লাইভ পথ থেকে সরে থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Batch API, 50% price", bn: "batch API, 50% দাম" } }],
    },
    {
      title: { en: "Load climbs, cache absorbs", bn: "লোড বাড়ে, ক্যাশ সামলায়" },
      body: {
        en: "At 100 requests a minute the cache answers 60. Only 40 model calls remain, right at the example limit of 40. Drag the slider to change traffic.",
        bn: "মিনিটে 100টা অনুরোধে ক্যাশ 60টার উত্তর দেয়। মডেল কল থাকে 40টা, উদাহরণ সীমা 40-এর ঠিক সমান। স্লাইডার টেনে ট্রাফিক বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Capacity bar", bn: "ক্ষমতার বার" } }, { kind: "change", text: { en: "Cache takes 60 of 100", bn: "ক্যাশ নেয় 100-এর 60" } }],
    },
    {
      title: { en: "Overload: degrade", bn: "ওভারলোড: degraded উত্তর" },
      body: {
        en: "Past the limit, the design serves degraded responses: a smaller model and fewer chunks. They are less exact but cost less. At 120 requests, 48 calls fit.",
        bn: "সীমা পেরোলে ডিজাইন degraded উত্তর দেয়: ছোট মডেল আর কম chunk। এগুলো কম নির্ভুল, কিন্তু খরচ কম। 120টা অনুরোধে 48টা কল চলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "RAG path: small model", bn: "RAG পথ: ছোট মডেল" } }],
    },
    {
      title: { en: "Extreme: errors", bn: "চরম অবস্থা: এরর" },
      body: {
        en: "Under extreme overload, even degraded answers run out. The excess calls get errors. Per-customer quotas stop one client from taking all capacity. At 200 requests, 20 calls fail.",
        bn: "চরম ওভারলোডে degraded উত্তরও ফুরিয়ে যায়। বাড়তি কল এরর পায়। প্রতি কাস্টমারের কোটা একজনকে সব ক্ষমতা নিতে দেয় না। 200টা অনুরোধে 20টা কল ব্যর্থ।",
      },
      changed: [{ kind: "change", text: { en: "Excess calls get errors", bn: "বাড়তি কল এরর পায়" } }],
    },
  ],
  recap: {
    en: "Higher load does not crash the app at once: the cache absorbs most of it, then the degraded path takes over, and only then do errors start. The traffic, hit rate and limit are example numbers.",
    bn: "লোড বাড়লে অ্যাপ সঙ্গে সঙ্গে ভেঙে পড়ে না: ক্যাশ বেশিরভাগ সামলায়, তারপর degraded পথ দায়িত্ব নেয়, তারপরই এরর শুরু হয়। ট্রাফিক, হিট হার আর সীমা উদাহরণ সংখ্যা।",
  },
  learn: [
    { text: { en: "What the router sends where", bn: "router কী কোথায় পাঠায়" }, step: 1 },
    { text: { en: "Why the batch API suits nightly jobs", bn: "রাতের জবে batch API কেন ভালো" }, step: 3 },
    { text: { en: "How the cache cuts model calls", bn: "ক্যাশ কীভাবে মডেল কল কমায়" }, step: 4 },
    { text: { en: "What a degraded response is", bn: "degraded উত্তর কী" }, step: 5 },
    { text: { en: "When a design may only return errors", bn: "কখন ডিজাইন শুধু এরর দিতে পারে" }, step: 6 },
  ],
};

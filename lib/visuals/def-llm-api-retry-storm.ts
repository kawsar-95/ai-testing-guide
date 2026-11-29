import type { VisualDef } from "./defs.ts";

/** The text of the 429 and retry storm visual. The backoff waits and the timeout seconds are example numbers. */
export const DEF: VisualDef = {
  id: "llm-api-retry-storm",
  title: { en: "A 429 and the retry storm", bn: "একটা 429 আর retry storm" },
  promise: {
    en: "Watch a naive retry loop turn one 429 into a flood, then watch backoff calm it.",
    bn: "দেখুন একটা সরল retry loop কীভাবে একটা 429-কে বন্যায় বদলে দেয়, আর backoff কীভাবে তা শান্ত করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A call goes out", bn: "একটা কল যায়" },
      body: {
        en: "The app sends a valid request to the LLM API. It comes back with a 200, and one request was enough.",
        bn: "অ্যাপ LLM API-তে একটা ঠিক অনুরোধ পাঠায়। উত্তর আসে 200, আর একটা অনুরোধই যথেষ্ট ছিল।",
      },
      changed: [{ kind: "add", text: { en: "Status 200, one request", bn: "স্ট্যাটাস 200, একটা অনুরোধ" } }],
    },
    {
      title: { en: "400 and 401", bn: "400 আর 401" },
      body: {
        en: "A 400 means the request is malformed. A 401 means the key is wrong or missing. Fix the request or the config. Never retry these two.",
        bn: "400 মানে অনুরোধটা ভুল গঠনের। 401 মানে key ভুল বা নেই। অনুরোধ বা কনফিগ ঠিক করুন। এ দুটো কখনো আবার চেষ্টা করবেন না।",
      },
      changed: [{ kind: "add", text: { en: "400, 401: never retry", bn: "400, 401: আবার চেষ্টা নয়" } }],
    },
    {
      title: { en: "A 429 arrives", bn: "একটা 429 আসে" },
      body: {
        en: "A 429 means too many requests or quota. It is a signal about your traffic, not an error to hide. It can be retried after a wait.",
        bn: "429 মানে অনেক বেশি অনুরোধ বা কোটা শেষ। এটা আপনার ট্রাফিক নিয়ে সংকেত, লুকানোর ব্যর্থতা নয়। অপেক্ষার পর আবার চেষ্টা করা যায়।",
      },
      changed: [{ kind: "add", text: { en: "429: wait, then retry", bn: "429: অপেক্ষা, তারপর চেষ্টা" } }],
    },
    {
      title: { en: "Retry with no wait", bn: "অপেক্ষা ছাড়া চেষ্টা" },
      body: {
        en: "A naive loop retries at once. One 429 becomes fifty requests in a second, and a rate limit becomes an outage. Use the switch to compare.",
        bn: "সরল loop সঙ্গে সঙ্গে আবার চেষ্টা করে। একটা 429 এক সেকেন্ডে পঞ্চাশটা অনুরোধ হয়ে যায়, আর rate limit হয়ে যায় outage। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "change", text: { en: "50 requests in 1 s", bn: "1 s-এ 50টা অনুরোধ" } }],
    },
    {
      title: { en: "Back off", bn: "ধীরে চেষ্টা (backoff)" },
      body: {
        en: "With backoff the app waits longer before each retry (example numbers: 1 s, 2 s, 4 s). Switch to backoff: the same 429 stays small.",
        bn: "backoff-এ অ্যাপ প্রতিবার আগের চেয়ে বেশি অপেক্ষা করে (নমুনা সংখ্যা: 1 s, 2 s, 4 s)। backoff-এ যান: একই 429 ছোট থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Waits grow: 1, 2, 4 s", bn: "অপেক্ষা বাড়ে: 1, 2, 4 s" } }],
    },
    {
      title: { en: "A stream is cut", bn: "স্ট্রিম কেটে যায়" },
      body: {
        en: "The server sends event A, event B, then the network drops. The client sees a partial answer and no end marker. It must say so, not show it as complete.",
        bn: "সার্ভার event A, event B পাঠায়, তারপর নেটওয়ার্ক কেটে যায়। client অর্ধেক উত্তর পায়, শেষ চিহ্ন পায় না। তাকে তা জানাতে হবে, সম্পূর্ণ বলে দেখানো যাবে না।",
      },
      changed: [{ kind: "add", text: { en: "No end marker: flagged", bn: "শেষ চিহ্ন নেই: চিহ্নিত" } }],
    },
    {
      title: { en: "Timeouts: client first", bn: "টাইমআউট: client আগে" },
      body: {
        en: "The provider timeout is when the service gives up. Yours is when your app gives up. Keep yours shorter, so the user sees an error, not a spinner (example: 30 s and 60 s).",
        bn: "provider timeout হলো সার্ভিস যখন হাল ছাড়ে। আপনারটা হলো আপনার অ্যাপ যখন ছাড়ে। আপনারটা ছোট রাখুন, যাতে ব্যবহারকারী spinner নয়, error দেখেন (নমুনা: 30 s আর 60 s)।",
      },
      changed: [{ kind: "add", text: { en: "Client 30 s < provider 60 s", bn: "client 30 s, provider 60 s (ছোট-বড়)" } }],
    },
  ],
  learn: [
    { text: { en: "Which codes to retry, and which never", bn: "কোন কোড আবার চেষ্টা করবেন, কোনটা নয়" }, step: 1 },
    { text: { en: "How a naive loop makes an outage", bn: "সরল loop কীভাবে outage বানায়" }, step: 3 },
    { text: { en: "How backoff keeps a 429 small", bn: "backoff কীভাবে 429-কে ছোট রাখে" }, step: 4 },
    { text: { en: "Why a cut stream must be flagged", bn: "কাটা স্ট্রিম কেন চিহ্নিত করতে হবে" }, step: 5 },
    { text: { en: "Why the client timeout is shorter", bn: "client timeout কেন ছোট হয়" }, step: 6 },
  ],
  recap: {
    en: "Retry 429, 500, 504 and 529 with backoff. Never retry 400 or 401. A loop with no wait turns one 429 into fifty requests in a second. The backoff and timeout seconds are examples.",
    bn: "429, 500, 504 আর 529 backoff দিয়ে আবার চেষ্টা করুন। 400 বা 401 কখনো নয়। অপেক্ষাহীন loop একটা 429-কে এক সেকেন্ডে পঞ্চাশটা অনুরোধ বানায়। backoff আর timeout-এর সেকেন্ডগুলো নমুনা।",
  },
};

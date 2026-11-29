import type { VisualDef } from "./defs.ts";

/** The text of the LangChain retries visual. The waits (1 s, then doubling) are example numbers. */
export const DEF: VisualDef = {
  id: "using-langchain-retries",
  title: { en: "A LangChain call retries with backoff", bn: "LangChain কল backoff দিয়ে আবার চেষ্টা করে" },
  promise: {
    en: "See which failures LangChain retries (429, 5xx, network) and which it drops at once (401, 404).",
    bn: "দেখুন LangChain কোন ব্যর্থতায় আবার চেষ্টা করে (429, 5xx, network) আর কোনটায় সঙ্গে সঙ্গে ছেড়ে দেয় (401, 404)।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "invoke sends the call", bn: "invoke কল পাঠায়" },
      body: {
        en: "model.invoke sends the request to the provider API. This is attempt 1. Use the slider to choose how many times the provider fails before it works.",
        bn: "model.invoke প্রোভাইডার API-তে অনুরোধ পাঠায়। এটা প্রথম চেষ্টা। স্লাইডার দিয়ে ঠিক করুন প্রোভাইডার কতবার ব্যর্থ হয়ে তারপর কাজ করবে।",
      },
      changed: [{ kind: "add", text: { en: "Attempt 1 on the time line", bn: "টাইম লাইনে প্রথম চেষ্টা" } }],
    },
    {
      title: { en: "Provider answers 429", bn: "প্রোভাইডার 429 দেয়" },
      body: {
        en: "The provider answers 429: too many requests. A 429 is on the list of errors that LangChain retries, so the call does not fail yet.",
        bn: "প্রোভাইডার 429 দেয়: অনেক বেশি অনুরোধ। 429 সেই তালিকায় আছে যাতে LangChain আবার চেষ্টা করে, তাই কল এখনই ব্যর্থ হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Attempt 1 failed: 429", bn: "প্রথম চেষ্টা ব্যর্থ: 429" } }],
    },
    {
      title: { en: "Wait, then retry", bn: "অপেক্ষা, তারপর আবার" },
      body: {
        en: "LangChain waits, then sends the call again. In this example the first wait is 1 s (example numbers). This is retry 1 of 6.",
        bn: "LangChain অপেক্ষা করে, তারপর কল আবার পাঠায়। এই উদাহরণে প্রথম অপেক্ষা 1 s (উদাহরণ সংখ্যা)। এটা ৬টার মধ্যে প্রথম আবার চেষ্টা।",
      },
      changed: [{ kind: "add", text: { en: "Wait 1 s, then attempt 2", bn: "1 s অপেক্ষা, তারপর চেষ্টা 2" } }, { kind: "change", text: { en: "Retries: 1 / 6", bn: "আবার চেষ্টা: 1 / 6" } }],
    },
    {
      title: { en: "The gap grows", bn: "ফাঁক বাড়তে থাকে" },
      body: {
        en: "This is exponential backoff: each wait is longer than the one before. In this example it doubles: 1 s, 2 s, 4 s. The slider sets how many failures come first.",
        bn: "এটা exponential backoff: প্রতিটা অপেক্ষা আগেরটার চেয়ে লম্বা। এই উদাহরণে তা দ্বিগুণ হয়: 1 s, 2 s, 4 s। স্লাইডার ঠিক করে আগে কতবার ব্যর্থ হবে।",
      },
      changed: [{ kind: "change", text: { en: "Gaps double (example numbers)", bn: "ফাঁক দ্বিগুণ (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "5xx retried too", bn: "5xx-তেও আবার চেষ্টা" },
      body: {
        en: "A 5xx error is a server error, and it is retried too. If a retry works, invoke returns the answer. With 6 failures or fewer, the call still works.",
        bn: "5xx হলো সার্ভারের এরর, আর এতেও আবার চেষ্টা হয়। কোনো চেষ্টা সফল হলে invoke উত্তর ফেরত দেয়। ৬ বা কম ব্যর্থতায় কল তবু কাজ করে।",
      },
      changed: [{ kind: "change", text: { en: "Failures are 5xx now", bn: "ব্যর্থতা এখন 5xx" } }, { kind: "add", text: { en: "Success after the retries", bn: "আবার চেষ্টার পর সফল" } }],
    },
    {
      title: { en: "401 stops at once", bn: "401 সঙ্গে সঙ্গে থামে" },
      body: {
        en: "A 401 means the key is not accepted. Waiting will not fix it, so LangChain does not retry 401 or 404. The error is raised on attempt 1.",
        bn: "401 মানে key গ্রহণ হয়নি। অপেক্ষায় তা ঠিক হবে না, তাই LangChain 401 বা 404-এ আবার চেষ্টা করে না। প্রথম চেষ্টাতেই এরর raise হয়।",
      },
      changed: [{ kind: "change", text: { en: "401: no retry, error at once", bn: "401: আবার চেষ্টা নেই, সঙ্গে সঙ্গে এরর" } }],
    },
    {
      title: { en: "Retries run out", bn: "চেষ্টা শেষ হয়" },
      body: {
        en: "If the provider keeps failing, the call stops after 6 retries, which is 7 attempts. Then invoke raises the error. This can hide an outage and make a request slow.",
        bn: "প্রোভাইডার ব্যর্থ হতে থাকলে ৬টা আবার চেষ্টার পর, মানে ৭টা চেষ্টার পর কল থামে। তখন invoke এরর raise করে। এটা আউটেজ লুকাতে ও রিকুয়েস্ট ধীর করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Retries: 6 / 6, then raise", bn: "আবার চেষ্টা: 6 / 6, তারপর raise" } }],
    },
  ],
  learn: [
    { text: { en: "What a retry with backoff is", bn: "backoff সহ আবার চেষ্টা কী" }, step: 3 },
    { text: { en: "Which errors are retried: 429, 5xx, network", bn: "কোন এরর আবার চেষ্টা হয়: 429, 5xx, network" }, step: 4 },
    { text: { en: "Why 401 and 404 are not retried", bn: "401 ও 404 কেন আবার চেষ্টা হয় না" }, step: 5 },
    { text: { en: "What happens after max_retries (6)", bn: "max_retries (6) শেষ হলে কী হয়" }, step: 6 },
  ],
  recap: {
    en: "LangChain retries network errors, 429 and 5xx with growing waits, up to 6 times by default. It does not retry 401 or 404. After the last retry it raises the error. The waits are example numbers.",
    bn: "LangChain network error, 429 ও 5xx-এ বাড়তে থাকা অপেক্ষা দিয়ে ডিফল্টে ৬ বার পর্যন্ত আবার চেষ্টা করে। 401 বা 404-এ করে না। শেষ চেষ্টার পর এরর raise করে। অপেক্ষার সংখ্যাগুলো উদাহরণ।",
  },
};

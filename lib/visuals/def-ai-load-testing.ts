import type { VisualDef } from "./defs.ts";

/** The text of the AI load testing visual. Times and speed are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "ai-load-testing",
  title: { en: "TTFT versus total time under load", bn: "লোডের নিচে TTFT বনাম মোট সময়" },
  promise: {
    en: "Add long questions to the mix and see the first token stay quick while the tokens and the time pile up.",
    bn: "মিশ্রণে লম্বা প্রশ্ন যোগ করুন আর দেখুন প্রথম token দ্রুতই থাকে, কিন্তু token আর সময় জমতে থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One short question", bn: "একটা ছোট প্রশ্ন" },
      body: {
        en: "A user asks a short question with max_tokens 64. The bar is the whole request, from send to the last word.",
        bn: "ব্যবহারকারী max_tokens 64 দিয়ে একটা ছোট প্রশ্ন করে। বারটা পুরো অনুরোধ, পাঠানো থেকে শেষ শব্দ পর্যন্ত।",
      },
      changed: [{ kind: "add", text: { en: "Short request, max_tokens 64", bn: "ছোট অনুরোধ, max_tokens 64" } }],
    },
    {
      title: { en: "First token", bn: "প্রথম token" },
      body: {
        en: "TTFT is how long until the user sees the first word. Here it is 0.3 s. These are example numbers, not measured.",
        bn: "TTFT হলো ব্যবহারকারী প্রথম শব্দ দেখা পর্যন্ত কত সময়। এখানে ০.৩ s। এগুলো উদাহরণের সংখ্যা, মাপা নয়।",
      },
      changed: [{ kind: "add", text: { en: "TTFT marker, 0.3 s", bn: "TTFT চিহ্ন, 0.3 s" } }],
    },
    {
      title: { en: "Total time", bn: "মোট সময়" },
      body: {
        en: "Total latency is TTFT plus the rest. It depends on the output length: max_tokens 800 takes far longer than 64. Example speed: 80 tokens per second.",
        bn: "মোট latency হলো TTFT আর বাকি অংশের যোগ। এটা আউটপুট দৈর্ঘ্যের ওপর নির্ভর করে: max_tokens 800 অনেক বেশি সময় নেয়। উদাহরণ গতি: 80 tokens per second।",
      },
      changed: [
        { kind: "add", text: { en: "Long request, max_tokens 800", bn: "লম্বা অনুরোধ, max_tokens 800" } },
        { kind: "change", text: { en: "Same TTFT, longer total", bn: "TTFT একই, মোট বেশি" } },
      ],
    },
    {
      title: { en: "The weighted mix", bn: "ওজনযুক্ত মিশ্রণ" },
      body: {
        en: "The Locust tasks have weights 10 and 2. That is 10 short and 2 long questions: the long one is about one request in six.",
        bn: "Locust টাস্কের ওজন ১০ আর ২। অর্থাৎ ১০টা ছোট আর ২টা লম্বা প্রশ্ন: লম্বাটা প্রায় ছয়টা অনুরোধের একটা।",
      },
      changed: [{ kind: "add", text: { en: "Mix: 10 short, 2 long", bn: "মিশ্রণ: ১০ ছোট, ২ লম্বা" } }],
    },
    {
      title: { en: "Long ones take most", bn: "লম্বাগুলো বেশিরভাগ নেয়" },
      body: {
        en: "One request in six, but most of the tokens and the time. Switch to short only: the bottleneck never shows up. Time shares use the example numbers.",
        bn: "ছয়টার একটা অনুরোধ, কিন্তু বেশিরভাগ token আর সময়। শুধু ছোট প্রশ্নে বদলান: bottleneck কখনো দেখা যায় না। সময়ের ভাগ উদাহরণ সংখ্যায়।",
      },
      changed: [
        { kind: "add", text: { en: "Share bars: requests, tokens", bn: "ভাগের বার: অনুরোধ, token" } },
        { kind: "change", text: { en: "Long: 17% of requests, 71% of tokens", bn: "লম্বা: অনুরোধ 17%, token 71%" } },
      ],
    },
    {
      title: { en: "Cut at max_tokens", bn: "max_tokens-এ কাটা" },
      body: {
        en: "Under strain a long answer can stop at the cap. Its stop_reason is max_tokens. The test fails if 1% or more are truncated. The cut here is a sketch.",
        bn: "চাপের নিচে লম্বা উত্তর সীমায় থেমে যেতে পারে। তার stop_reason হয় max_tokens। 1% বা বেশি কাটা পড়লে টেস্ট ব্যর্থ। এখানকার কাটাটা স্কেচ।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: max_tokens", bn: "থামার কারণ: max_tokens" } }],
    },
    {
      title: { en: "Quiet fallback", bn: "নীরব fallback" },
      body: {
        en: "The server can fall back to a smaller model. The answer still comes back as a 200, but the quality drops. Log the model id to see it.",
        bn: "server ছোট মডেলে ফিরে যেতে পারে। উত্তর তবু 200 হয়ে আসে, কিন্তু মান কমে যায়। দেখতে হলে model id লগ করুন।",
      },
      changed: [
        { kind: "add", text: { en: "Smaller fallback model", bn: "ছোট fallback মডেল" } },
        { kind: "change", text: { en: "Status 200, quality down", bn: "স্ট্যাটাস 200, মান কম" } },
      ],
    },
  ],
  learn: [
    { text: { en: "TTFT is not total time", bn: "TTFT আর মোট সময় এক নয়" }, step: 2 },
    { text: { en: "Total time follows output length", bn: "মোট সময় আউটপুট দৈর্ঘ্য মেনে চলে" }, step: 2 },
    { text: { en: "A weighted mix finds the bottleneck", bn: "ওজনযুক্ত মিশ্রণ bottleneck খুঁজে দেয়" }, step: 4 },
    { text: { en: "Truncation and fallback hide in a 200", bn: "কাটা ও fallback 200-এর আড়ালে লুকায়" }, step: 6 },
  ],
  recap: {
    en: "Time to first token stays small while long questions, one in six, hold most of the tokens and time. A short-only test misses this, and a status code misses truncation and fallback. Times are example numbers.",
    bn: "প্রথম token দ্রুত থাকে, কিন্তু ছয়টার একটা লম্বা প্রশ্ন বেশিরভাগ token আর সময় নেয়। শুধু ছোট প্রশ্নের টেস্ট এটা মিস করে, আর status code মিস করে কাটা ও fallback। সময়গুলো উদাহরণ সংখ্যা।",
  },
};

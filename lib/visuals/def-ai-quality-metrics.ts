import type { VisualDef } from "./defs.ts";

/** The text of the AI quality metrics visual. The numbers 20 requests, 1 s, 8 s, 0.92 and the token counts are examples. */
export const DEF: VisualDef = {
  id: "ai-quality-metrics",
  title: { en: "Average hides the slow tail", bn: "গড় ধীর লেজ লুকিয়ে রাখে" },
  promise: {
    en: "Slide the slow share and watch the average stay calm while P95 jumps.",
    bn: "ধীর অনুরোধের ভাগ স্লাইড করুন আর দেখুন গড় শান্ত থাকে কিন্তু P95 লাফ দেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Eval run scores cases", bn: "eval run কেসে স্কোর দেয়" },
      body: {
        en: "An eval run scores each test case with DeepEval or Ragas metrics. Each metric gives a 0 to 1 score per case.",
        bn: "একটা eval run প্রতিটা টেস্ট কেসে DeepEval বা Ragas মেট্রিক দিয়ে স্কোর দেয়। প্রতি কেসে স্কোর ০ থেকে ১।",
      },
      changed: [{ kind: "add", text: { en: "Eval run, scores 0 to 1", bn: "eval run, স্কোর 0 থেকে 1" } }],
    },
    {
      title: { en: "Scores become rates", bn: "স্কোর হয় রেট" },
      body: {
        en: "The dashboard aggregates: the mean, or P95 for latency. The Hallucination score is higher-is-better, so rate = 1 - mean score. Example: mean 0.92 gives 0.08.",
        bn: "ড্যাশবোর্ড একত্র করে: গড়, আর latency-র জন্য P95। Hallucination স্কোর যত বেশি তত ভালো, তাই rate = 1 - গড় স্কোর। উদাহরণ: 0.92 থেকে 0.08।",
      },
      changed: [{ kind: "add", text: { en: "Aggregate: mean or P95", bn: "একত্র: গড় বা P95" } }, { kind: "add", text: { en: "Rate 0.08 (example numbers)", bn: "রেট 0.08 (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "Tag model and prompt", bn: "মডেল ও প্রম্পট ট্যাগ" },
      body: {
        en: "One row is stored: date, metric name, value, model, prompt version. The tags let the dashboard answer “did the last change help?”",
        bn: "একটা সারি জমা হয়: তারিখ, মেট্রিকের নাম, মান, model, prompt version। ট্যাগ থাকলে ড্যাশবোর্ড বলতে পারে “শেষ পরিবর্তন কি কাজে লেগেছে?”",
      },
      changed: [{ kind: "add", text: { en: "Stored row with model and prompt", bn: "model ও prompt সহ জমা সারি" } }],
    },
    {
      title: { en: "Latency bars appear", bn: "latency বার আসে" },
      body: {
        en: "Latency needs the whole spread of response times. Here are 20 requests, one bar each. Example numbers: fast 1 s, slow 8 s. Use the slider to change the slow ones.",
        bn: "latency-র জন্য সব response time-এর বিস্তার দরকার। এখানে 20টা অনুরোধ, একটা করে বার। উদাহরণ সংখ্যা: দ্রুত 1 s, ধীর 8 s। স্লাইডারে ধীরগুলো বদলান।",
      },
      changed: [{ kind: "add", text: { en: "20 request bars (example numbers)", bn: "20টা অনুরোধ বার (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "Average looks fine", bn: "গড় ঠিকই দেখায়" },
      body: {
        en: "The average is the mean of all latencies. With one slow request it moves only a little. Slide up: it still climbs slowly and looks calm.",
        bn: "গড় হলো সব latency-র মান। একটা ধীর অনুরোধে সেটা সামান্যই নড়ে। স্লাইড বাড়ান: সেটা ধীরে ধীরে বাড়ে আর শান্ত দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Average line", bn: "গড় রেখা" } }],
    },
    {
      title: { en: "P95 exposes the tail", bn: "P95 লেজ দেখায়" },
      body: {
        en: "P95 is the time 95% of requests beat. Slide to 2 slow requests of 20: the average moves a little, but P95 jumps from 1 s to 8 s.",
        bn: "P95 হলো যে সময়কে 95% অনুরোধ হারায়। 20টার মধ্যে 2টা ধীর করুন: গড় সামান্য নড়ে, কিন্তু P95 লাফ দিয়ে 1 s থেকে 8 s হয়।",
      },
      changed: [{ kind: "add", text: { en: "P95 line", bn: "P95 রেখা" } }, { kind: "change", text: { en: "Slow bars turn rust", bn: "ধীর বার লালচে হয়" } }],
    },
    {
      title: { en: "Cost from usage tokens", bn: "টোকেন থেকে খরচ" },
      body: {
        en: "Cost is computed, not scored: input_tokens * input_price + output_tokens * output_price, from the usage object. Example: 1200 in, 300 out, the page's illustrative prices.",
        bn: "খরচ গণনা করা হয়, স্কোর নয়: input_tokens * input_price + output_tokens * output_price, usage object থেকে। উদাহরণ: 1200 in, 300 out, পেজের নমুনা দাম।",
      },
      changed: [{ kind: "add", text: { en: "Cost $0.0081 (example numbers)", bn: "খরচ $0.0081 (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "Break it: no tag", bn: "ভাঙুন: ট্যাগ নেই" },
      body: {
        en: "Without model and prompt version on the row, a drop after a deploy and a drop from normal variance look the same. The cause cannot be traced.",
        bn: "সারিতে model আর prompt version না থাকলে deploy-এর পরের পতন আর স্বাভাবিক variance-এর পতন একই দেখায়। কারণ খুঁজে পাওয়া যায় না।",
      },
      changed: [{ kind: "change", text: { en: "Version tag missing", bn: "ভার্সন ট্যাগ নেই" } }, { kind: "change", text: { en: "Cause cannot be traced", bn: "কারণ খুঁজে পাওয়া যায় না" } }],
    },
  ],
  learn: [
    { text: { en: "Hallucination rate is 1 - mean score", bn: "Hallucination rate হলো 1 - গড় স্কোর" }, step: 1 },
    { text: { en: "Why to tag model and prompt version", bn: "কেন model ও prompt version ট্যাগ করবেন" }, step: 2 },
    { text: { en: "Why the average hides slow requests", bn: "কেন গড় ধীর অনুরোধ লুকায়" }, step: 4 },
    { text: { en: "What P95 shows that the average does not", bn: "P95 যা দেখায় গড় যা দেখায় না" }, step: 5 },
    { text: { en: "How cost comes from token counts", bn: "টোকেন গণনা থেকে খরচ কীভাবে আসে" }, step: 6 },
  ],
  recap: {
    en: "Use a percentile for latency, tag every row with model and prompt version, and compute cost from tokens. The numbers 1 s, 8 s and 20 requests are examples.",
    bn: "latency-র জন্য percentile ব্যবহার করুন, প্রতিটা সারিতে model ও prompt version ট্যাগ করুন, আর টোকেন থেকে খরচ গণনা করুন। 1 s, 8 s ও 20 অনুরোধ উদাহরণ সংখ্যা।",
  },
};

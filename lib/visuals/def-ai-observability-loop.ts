import type { VisualDef } from "./defs.ts";

/** The text of the AI observability visual. The numbers are example numbers: the page gives none. */
export const DEF: VisualDef = {
  id: "ai-observability-loop",
  title: { en: "Trace, sample, score, alert", bn: "ট্রেস, স্যাম্পল, স্কোর, অ্যালার্ট" },
  promise: {
    en: "Watch traces flow in, a sample get scored, and an alert fire when the score drops.",
    bn: "ট্রেস আসতে দেখুন, একটা স্যাম্পল স্কোর হতে দেখুন, আর স্কোর কমলে অ্যালার্ট বাজতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A call becomes a trace", bn: "একটা কল হয় ট্রেস" },
      body: {
        en: "A trace is the record of one call to the model: input, output, latency, token counts, model, timestamp. Phoenix or LangFuse wraps the call your app already makes.",
        bn: "ট্রেস হলো model-এ একটা কলের রেকর্ড: input, output, latency, টোকেন গণনা, model, timestamp। Phoenix বা LangFuse অ্যাপের আগে থেকে করা কলটাকে মুড়ে নেয়।",
      },
      changed: [{ kind: "add", text: { en: "One trace from the app", bn: "অ্যাপ থেকে একটা ট্রেস" } }],
    },
    {
      title: { en: "Spans nest inside", bn: "স্প্যান ভেতরে থাকে" },
      body: {
        en: "A span is a sub-step inside a trace, such as one retrieval call within a RAG answer. Example numbers: 2 spans in this trace.",
        bn: "স্প্যান হলো ট্রেসের ভেতরের একটা উপ-ধাপ, যেমন RAG উত্তরের মধ্যে একটা retrieval কল। নমুনা সংখ্যা: এই ট্রেসে 2টা স্প্যান।",
      },
      changed: [{ kind: "add", text: { en: "Two spans inside the trace", bn: "ট্রেসের ভেতরে দুটো স্প্যান" } }],
    },
    {
      title: { en: "Traces group in sessions", bn: "ট্রেস সেশনে জোটে" },
      body: {
        en: "A session groups the traces of one conversation. Without it, a pile of single calls cannot show a failure over several turns. Example numbers: 1000 traces, 4 per session.",
        bn: "সেশন একটা কথোপকথনের ট্রেসগুলো একসাথে রাখে। এ ছাড়া একগাদা একক কল বহু-ধাপের ব্যর্থতা দেখাতে পারে না। নমুনা সংখ্যা: 1000 ট্রেস, সেশনে 4টা।",
      },
      changed: [{ kind: "add", text: { en: "Sessions of 4 traces", bn: "৪ ট্রেসের সেশন" } }, { kind: "change", text: { en: "1000 traces in", bn: "1000 ট্রেস এসেছে" } }],
    },
    {
      title: { en: "Sample a subset", bn: "একটা অংশ স্যাম্পল" },
      body: {
        en: "The loop does not score everything. It samples a subset of the traces. Example numbers: a 5% sample of 1000 traces is 50 traces.",
        bn: "লুপ সবকিছু স্কোর করে না। সে ট্রেসের একটা অংশ স্যাম্পল করে। নমুনা সংখ্যা: 1000 ট্রেসের 5% স্যাম্পল মানে 50টা ট্রেস।",
      },
      changed: [{ kind: "add", text: { en: "Sample: 50 traces", bn: "স্যাম্পল: 50 ট্রেস" } }],
    },
    {
      title: { en: "Run an eval metric", bn: "eval মেট্রিক চালান" },
      body: {
        en: "The sample goes to an eval metric. It is the same DeepEval- and Ragas-style metric from the eval modules, now on live traffic. Example numbers: 45 of 50 pass, score 0.90.",
        bn: "স্যাম্পল যায় একটা eval মেট্রিকে। এটা eval মডিউলের সেই একই DeepEval- ও Ragas-স্টাইল মেট্রিক, এখন live traffic-এ। নমুনা সংখ্যা: 50-এর 45টা পাস, স্কোর 0.90।",
      },
      changed: [{ kind: "add", text: { en: "Pass or fail for each sample", bn: "প্রতিটা স্যাম্পলে পাস বা ফেল" } }, { kind: "change", text: { en: "Score 0.90", bn: "স্কোর 0.90" } }],
    },
    {
      title: { en: "Score stays above", bn: "স্কোর লাইনের ওপরে" },
      body: {
        en: "The alert checks the score against a line. Example numbers: the line is 0.80, the score is 0.90. The score is above the line, so the alert stays quiet.",
        bn: "অ্যালার্ট স্কোরকে একটা লাইনের সাথে মেলায়। নমুনা সংখ্যা: লাইন 0.80, স্কোর 0.90। স্কোর লাইনের ওপরে, তাই অ্যালার্ট চুপ থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Alert line 0.80", bn: "অ্যালার্ট লাইন 0.80" } }, { kind: "change", text: { en: "Alert quiet", bn: "অ্যালার্ট চুপ" } }],
    },
    {
      title: { en: "Quality drops: alert", bn: "মান কমে: অ্যালার্ট" },
      body: {
        en: "Live traffic gets worse, and the same metric sees it. Use the slider to set the quality. Below 0.80 the alert fires. A fixed test set could not see this. Example numbers.",
        bn: "live traffic খারাপ হয়, আর একই মেট্রিক তা দেখে। স্লাইডার দিয়ে মান ঠিক করুন। 0.80-এর নিচে অ্যালার্ট বাজে। নির্দিষ্ট test set এটা দেখতে পেত না। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Score drops below the line", bn: "স্কোর লাইনের নিচে নামে" } }, { kind: "add", text: { en: "Alert fires", bn: "অ্যালার্ট বাজে" } }],
    },
  ],
  learn: [
    { text: { en: "What a trace, a span and a session are", bn: "ট্রেস, স্প্যান আর সেশন কী" }, step: 2 },
    { text: { en: "The loop: collect, sample, eval, alert", bn: "লুপ: সংগ্রহ, স্যাম্পল, eval, অ্যালার্ট" }, step: 4 },
    { text: { en: "Why a sample is enough to score", bn: "স্কোর করতে কেন স্যাম্পলই যথেষ্ট" }, step: 3 },
    { text: { en: "Live traffic can fail where a test set passes", bn: "test set পাস করলেও live traffic ব্যর্থ হতে পারে" }, step: 6 },
  ],
  recap: {
    en: "Collect traces, sample a subset, run an eval metric on the sample, and alert if it degrades. It is the eval-module metric on live traffic. All numbers here are examples.",
    bn: "ট্রেস সংগ্রহ করুন, একটা অংশ স্যাম্পল করুন, স্যাম্পলে eval মেট্রিক চালান, আর কমলে অ্যালার্ট দিন। এটা eval মডিউলের মেট্রিক, live traffic-এ। এখানকার সব সংখ্যা নমুনা।",
  },
};

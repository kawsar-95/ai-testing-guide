import type { VisualDef } from "./defs.ts";

/** The text of the observability canary visual. The scores, the hours and the 0.90 baseline are example numbers. */
export const DEF: VisualDef = {
  id: "observability-canary",
  title: { en: "The canary catches a silent model update", bn: "ক্যানারি ধরে নীরব মডেল আপডেট" },
  promise: {
    en: "Watch canary scores hold steady, then step down the day the provider swaps the model.",
    bn: "ক্যানারির স্কোর স্থির থাকতে দেখুন, তারপর প্রোভাইডার মডেল বদলানোর দিন তা নেমে যেতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Trace every call", bn: "প্রতিটা কল ট্রেস করুন" },
      body: {
        en: "A trace holds the question, the retrieved chunk ids, the answer, the latency and the token counts. Without the chunk ids, a grounding failure and a generation failure look the same.",
        bn: "ট্রেসে থাকে প্রশ্ন, retrieved chunk id, উত্তর, latency আর টোকেন সংখ্যা। chunk id না থাকলে grounding ব্যর্থতা আর generation ব্যর্থতা একই দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Trace: question, chunk ids, tokens", bn: "ট্রেস: প্রশ্ন, chunk id, টোকেন" } }],
    },
    {
      title: { en: "Sample every category", bn: "প্রতিটা ধরন থেকে নিন" },
      body: {
        en: "Production evaluation scores sampled real traffic. The sample is stratified: it covers every category, and it always includes the rare, high-risk ones such as compliance.",
        bn: "প্রোডাকশন মূল্যায়ন আসল ট্রাফিকের নমুনা স্কোর করে। নমুনা stratified: প্রতিটা ধরন থাকে, আর কমপ্লায়েন্সের মতো বিরল ঝুঁকিপূর্ণগুলো সবসময় থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Stratified sample, rare ones kept", bn: "stratified নমুনা, বিরলগুলো রাখা" } }],
    },
    {
      title: { en: "Run the canary", bn: "ক্যানারি চালান" },
      body: {
        en: "The canary is a fixed dataset of real questions, run on a schedule. Each run gives one score, stored with its time. Example numbers: one run an hour, scores near 0.90.",
        bn: "ক্যানারি হলো আসল প্রশ্নের একটা নির্দিষ্ট dataset, নির্ধারিত সময়ে চালানো। প্রতি রানে একটা স্কোর, সময়সহ সংরক্ষিত। উদাহরণ সংখ্যা: ঘণ্টায় একবার, স্কোর প্রায় 0.90।",
      },
      changed: [{ kind: "add", text: { en: "Scores stored per run", bn: "প্রতি রানের স্কোর সংরক্ষিত" } }],
    },
    {
      title: { en: "Set the threshold", bn: "সীমা ঠিক করুন" },
      body: {
        en: "An alert needs a threshold, a window and an owner. The threshold comes from the baseline, not a guess. Example: baseline 0.90 minus 0.05 gives 0.85. Try the window slider.",
        bn: "অ্যালার্টে দরকার সীমা, উইন্ডো আর owner। সীমা আসে baseline থেকে, অনুমান থেকে নয়। উদাহরণ: baseline 0.90 বিয়োগ 0.05 = 0.85। উইন্ডো স্লাইডার চালান।",
      },
      changed: [{ kind: "add", text: { en: "Threshold 0.85, window, owner", bn: "সীমা 0.85, উইন্ডো, owner" } }],
    },
    {
      title: { en: "One bad score", bn: "একটা খারাপ স্কোর" },
      body: {
        en: "One score falls to 0.74 (example). That is noise. With a window of 2 hours or more, no alert fires. Set the window to 1 hour and the same point raises a false alarm.",
        bn: "একটা স্কোর নেমে 0.74 (উদাহরণ)। এটা শব্দ। ২ ঘণ্টা বা তার বেশি উইন্ডোতে অ্যালার্ট বাজে না। উইন্ডো 1 ঘণ্টা করলে একই বিন্দুতে ভুল অ্যালার্ট বাজে।",
      },
      changed: [{ kind: "add", text: { en: "One point below the threshold", bn: "একটা বিন্দু সীমার নিচে" } }],
    },
    {
      title: { en: "Silent update", bn: "নীরব আপডেট" },
      body: {
        en: "The provider changes the model under the same id. Nothing in your code changed. Example numbers: the scores step down to about 0.78 and stay there. Use the switch to turn the update off.",
        bn: "প্রোভাইডার একই id রেখে মডেল বদলায়। আপনার code-এ কিছু বদলায়নি। উদাহরণ সংখ্যা: স্কোর নেমে প্রায় 0.78 হয়ে থেকে যায়। সুইচ দিয়ে আপডেট বন্ধ করুন।",
      },
      changed: [{ kind: "change", text: { en: "Same id, new weights", bn: "একই id, নতুন weights" } }, { kind: "add", text: { en: "Scores step down", bn: "স্কোর ধাপে নামে" } }],
    },
    {
      title: { en: "The window fires", bn: "উইন্ডো অ্যালার্ট দেয়" },
      body: {
        en: "The alert fires once, when every score in the window is below the threshold. The longer the window, the later it fires, but a single noisy point never triggers it.",
        bn: "উইন্ডোর সব স্কোর সীমার নিচে গেলে অ্যালার্ট একবার বাজে। উইন্ডো যত লম্বা, তত দেরিতে বাজে, কিন্তু একটা শব্দের বিন্দু কখনো এটা বাজায় না।",
      },
      changed: [{ kind: "add", text: { en: "Alert fires after the window", bn: "উইন্ডোর পর অ্যালার্ট বাজে" } }],
    },
    {
      title: { en: "The owner is paged", bn: "owner-কে ডাকা হয়" },
      body: {
        en: "An alert without an owner is a notification nobody reads. The named owner, team-ai-quality, is paged and checks the model update, with the trace chunk ids to hand.",
        bn: "owner ছাড়া অ্যালার্ট এমন নোটিফিকেশন যা কেউ পড়ে না। নাম ধরা owner, team-ai-quality, পেজ হয় আর trace-এর chunk id হাতে নিয়ে মডেল আপডেট দেখে।",
      },
      changed: [{ kind: "change", text: { en: "Owner team-ai-quality paged", bn: "owner team-ai-quality পেজ হলো" } }],
    },
  ],
  learn: [
    { text: { en: "What a trace must hold", bn: "ট্রেসে কী থাকতে হবে" }, step: 0 },
    { text: { en: "Why a canary stores scores over time", bn: "ক্যানারি কেন সময়ের সাথে স্কোর রাখে" }, step: 2 },
    { text: { en: "Where the threshold comes from", bn: "সীমা কোথা থেকে আসে" }, step: 3 },
    { text: { en: "Why one bad request is only noise", bn: "একটা খারাপ request কেন শুধু শব্দ" }, step: 4 },
    { text: { en: "How a window catches a silent update", bn: "উইন্ডো কীভাবে নীরব আপডেট ধরে" }, step: 6 },
  ],
  recap: {
    en: "A single request is noise. An alert with a threshold from the baseline, a window and an owner fires once, only after the real step. The scores are example numbers.",
    bn: "একটা request শুধু শব্দ। baseline থেকে নেওয়া সীমা, উইন্ডো আর owner-সহ অ্যালার্ট আসল ধাপের পরেই একবার বাজে। স্কোরগুলো উদাহরণ সংখ্যা।",
  },
};

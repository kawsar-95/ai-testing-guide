import type { VisualDef } from "./defs.ts";

/** The text of the "One test, many judge calls" visual. Scores 0.6 and 0.2, 1 call for relevancy and 5 claims are example numbers. */
export const DEF: VisualDef = {
  id: "deepeval-judge-calls",
  title: { en: "One test, many judge calls", bn: "একটা টেস্ট, অনেক জাজ কল" },
  promise: {
    en: "Move the threshold and watch a score flip from pass to fail, then add cases and metrics and watch the judge calls grow.",
    bn: "থ্রেশহোল্ড সরান আর দেখুন স্কোর পাস থেকে ব্যর্থ হয়ে যায়, তারপর কেস ও metric বাড়িয়ে জাজ কল বাড়তে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Build the test case", bn: "test case বানান" },
      body: {
        en: "A Pytest test builds an LLMTestCase. It holds the input, the actual_output and the context the answer should agree with.",
        bn: "একটা Pytest টেস্ট LLMTestCase বানায়। তাতে থাকে input, actual_output আর যে context-এর সাথে উত্তর মিলতে হবে সেটা।",
      },
      changed: [{ kind: "add", text: { en: "LLMTestCase with its fields", bn: "ফিল্ডসহ LLMTestCase" } }],
    },
    {
      title: { en: "Metric reads its fields", bn: "metric নিজের ফিল্ড পড়ে" },
      body: {
        en: "The metric is the check. Each metric reads its own fields: HallucinationMetric reads context.",
        bn: "metric হলো চেক। প্রতিটা metric নিজের ফিল্ড পড়ে: HallucinationMetric পড়ে context।",
      },
      changed: [{ kind: "add", text: { en: "Metric reads context", bn: "metric context পড়ে" } }],
    },
    {
      title: { en: "Judge scores it", bn: "জাজ স্কোর দেয়" },
      body: {
        en: "Almost all built-in metrics ask a model to judge. That is a judge call. It returns a score from 0 to 1 (example: 0.6).",
        bn: "প্রায় সব built-in metric একটা model-কে বিচার করতে বলে। এটাই একটা জাজ কল। সে ০ থেকে ১-এর মধ্যে স্কোর দেয় (উদাহরণ: 0.6)।",
      },
      changed: [{ kind: "add", text: { en: "Judge model, score 0.6", bn: "জাজ model, স্কোর 0.6" } }, { kind: "add", text: { en: "1 judge call (example)", bn: "1টা জাজ কল (উদাহরণ)" } }],
    },
    {
      title: { en: "Score meets threshold?", bn: "স্কোর থ্রেশহোল্ড ছোঁয়?" },
      body: {
        en: "A metric passes when the score meets its threshold. The default is 0.5. Drag the slider: the same 0.6 passes or fails.",
        bn: "স্কোর threshold ছুঁলে metric পাস করে। default 0.5। স্লাইডার টানুন: একই 0.6 পাস বা ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Threshold slider, default 0.5", bn: "থ্রেশহোল্ড স্লাইডার, default 0.5" } }, { kind: "add", text: { en: "Pass or fail", bn: "পাস বা ব্যর্থ" } }],
    },
    {
      title: { en: "assert_test decides", bn: "assert_test সিদ্ধান্ত নেয়" },
      body: {
        en: "assert_test runs the metrics inside the test. A metric below its threshold fails that test.",
        bn: "assert_test টেস্টের ভেতরে metric চালায়। threshold-এর নিচে থাকা metric সেই টেস্ট ব্যর্থ করে।",
      },
      changed: [{ kind: "add", text: { en: "Test passed or failed", bn: "টেস্ট পাস বা ব্যর্থ" } }],
    },
    {
      title: { en: "Parametrise many cases", bn: "অনেক কেস parametrise" },
      body: {
        en: "Pytest parametrisation gives many cases. Two metrics on fifty cases is at least a hundred judge calls.",
        bn: "Pytest parametrisation অনেক কেস দেয়। পঞ্চাশটা কেসে দুটো metric মানে অন্তত একশোটা জাজ কল।",
      },
      changed: [{ kind: "add", text: { en: "50 cases, 2 metrics", bn: "50টা কেস, 2টা metric" } }, { kind: "change", text: { en: "Judge calls: 100 or more", bn: "জাজ কল: 100 বা বেশি" } }],
    },
    {
      title: { en: "Heavy metric multiplies", bn: "ভারী metric গুণ করে" },
      body: {
        en: "FaithfulnessMetric extracts the claims, then checks each one. With 5 claims (example numbers) that is 6 calls. A case with relevancy costs 7, so 350 calls.",
        bn: "FaithfulnessMetric আগে দাবিগুলো বের করে, তারপর প্রতিটা যাচাই করে। 5টা দাবিতে (উদাহরণ সংখ্যা) তা 6 কল। relevancy-সহ প্রতি কেসে 7, মোট 350 কল।",
      },
      changed: [{ kind: "change", text: { en: "Faithfulness: 1 + 5 = 6 calls", bn: "Faithfulness: 1 + 5 = 6 কল" } }, { kind: "change", text: { en: "Judge calls: 350 (example)", bn: "জাজ কল: 350 (উদাহরণ)" } }],
    },
    {
      title: { en: "Break it on purpose", bn: "ইচ্ছা করে ভাঙুন" },
      body: {
        en: "Test a deliberately bad answer. It should score low (example: 0.2). Set the threshold to 0.1 and the bad answer passes.",
        bn: "ইচ্ছা করে একটা খারাপ উত্তর টেস্ট করুন। তার স্কোর কম হওয়া উচিত (উদাহরণ: 0.2)। threshold 0.1 করলে খারাপ উত্তরও পাস করে।",
      },
      changed: [{ kind: "change", text: { en: "Bad answer, score 0.2", bn: "খারাপ উত্তর, স্কোর 0.2" } }, { kind: "change", text: { en: "Low threshold lets it pass", bn: "কম threshold-এ পাস করে" } }],
    },
  ],
  learn: [
    { text: { en: "What a metric reads and returns", bn: "metric কী পড়ে আর কী ফেরত দেয়" }, step: 2 },
    { text: { en: "Pass means score meets threshold", bn: "পাস মানে স্কোর threshold ছোঁয়া" }, step: 3 },
    { text: { en: "Why judge calls multiply", bn: "জাজ কল কেন গুণ হয়" }, step: 6 },
    { text: { en: "Why a bad answer test matters", bn: "খারাপ উত্তরের টেস্ট কেন জরুরি" }, step: 7 },
  ],
  recap: {
    en: "A score passes when it meets the threshold, and the default 0.5 is not a bar you chose. Every metric is one or more judge calls per case, so cost grows with cases. The 0.6, 0.2 and 5 claims are example numbers.",
    bn: "স্কোর threshold ছুঁলে পাস করে, আর default 0.5 আপনার বেছে নেওয়া মাপকাঠি নয়। প্রতিটা metric প্রতি কেসে এক বা একাধিক জাজ কল, তাই কেস বাড়লে খরচ বাড়ে। 0.6, 0.2 আর 5টা দাবি উদাহরণ সংখ্যা।",
  },
};

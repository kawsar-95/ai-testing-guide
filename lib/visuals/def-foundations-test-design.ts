import type { VisualDef } from "./defs.ts";

/** The text of the test design visual (pairwise testing). */
export const DEF: VisualDef = {
  id: "foundations-test-design",
  title: { en: "Pairwise cuts the combinations", bn: "Pairwise কম্বিনেশন কমিয়ে দেয়" },
  promise: {
    en: "See all combinations shrink to a pairwise set that still covers every pair of values.",
    bn: "দেখুন সব কম্বিনেশন ছোট একটা pairwise সেটে নেমে আসে, অথচ প্রতিটা জোড়া কভার থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Four parameters", bn: "চারটা প্যারামিটার" },
      body: {
        en: "The page's example has browser (3 values), operating system (2), user role (3) and locale (2). Use the slider to change the number of browsers.",
        bn: "পাতার উদাহরণে আছে browser (3টা ভ্যালু), operating system (2), user role (3) ও locale (2)। স্লাইডার (slider) দিয়ে browser-এর সংখ্যা বদলান।",
      },
      changed: [{ kind: "add", text: { en: "4 parameters, 10 values", bn: "4টা প্যারামিটার, 10টা ভ্যালু" } }],
    },
    {
      title: { en: "Count every combination", bn: "প্রতিটা কম্বিনেশন গুনুন" },
      body: {
        en: "Full combinations are the product of the value counts: 3 × 2 × 3 × 2 = 36. This is the 'all combinations' bar.",
        bn: "পূর্ণ কম্বিনেশন হলো ভ্যালু সংখ্যার গুণফল: 3 × 2 × 3 × 2 = 36। এটাই 'সব কম্বিনেশন' বার।",
      },
      changed: [{ kind: "add", text: { en: "Bar: all combinations", bn: "বার: সব কম্বিনেশন" } }],
    },
    {
      title: { en: "List the pairs", bn: "জোড়াগুলো তালিকা করুন" },
      body: {
        en: "Pairwise coverage items are pairs of values for any two parameters, such as (browser, chromium) with (os, linux). Here that makes 37 pairs.",
        bn: "Pairwise-এর কভারেজ আইটেম হলো যেকোনো দুটি প্যারামিটারের ভ্যালুর জোড়া, যেমন (browser, chromium) আর (os, linux)। এখানে মোট 37টা জোড়া।",
      },
      changed: [{ kind: "add", text: { en: "37 pairs to cover", bn: "37টা জোড়া কভার করতে হবে" } }],
    },
    {
      title: { en: "Generate a pairwise set", bn: "pairwise সেট বানান" },
      body: {
        en: "One test case covers 6 pairs at once. A generator script picks cases until every pair is covered. The set size is an example, not a page number (example numbers).",
        bn: "একটা টেস্ট কেস একসাথে 6টা জোড়া কভার করে। জেনারেটর স্ক্রিপ্ট সব জোড়া কভার না হওয়া পর্যন্ত কেস বাছে। সেটের আকার একটা উদাহরণ, পাতার সংখ্যা নয় (example numbers)।",
      },
      changed: [
        { kind: "add", text: { en: "Bar: pairwise set", bn: "বার: pairwise সেট" } },
        { kind: "add", text: { en: "Generator script", bn: "জেনারেটর স্ক্রিপ্ট" } },
      ],
    },
    {
      title: { en: "Compare the two bars", bn: "দুটো বার মেলান" },
      body: {
        en: "The pairwise set is far smaller than all combinations. It can never be smaller than the two largest value counts multiplied: 3 × 3 = 9 here.",
        bn: "Pairwise সেট সব কম্বিনেশনের চেয়ে অনেক ছোট। দুটি সবচেয়ে বড় ভ্যালু সংখ্যার গুণফলের চেয়ে ছোট হতে পারে না: এখানে 3 × 3 = 9।",
      },
      changed: [{ kind: "change", text: { en: "Far fewer cases than 36", bn: "36-এর চেয়ে অনেক কম কেস" } }],
    },
    {
      title: { en: "Prove the coverage", bn: "কভারেজ প্রমাণ করুন" },
      body: {
        en: "Do not trust a set made by hand. Ask Claude to run a generator script and show how many pairs it covers. Pairs matter: about 97% of failures in a limited study came from one or two conditions.",
        bn: "হাতে বানানো সেট বিশ্বাস করবেন না। Claude-কে জেনারেটর স্ক্রিপ্ট চালাতে বলুন এবং সেট কতগুলো জোড়া কভার করে তা দেখাতে বলুন। জোড়া জরুরি, কারণ একটা সীমিত গবেষণায় প্রায় 97% failure এক বা দুটি কন্ডিশন থেকে এসেছিল।",
      },
      changed: [{ kind: "add", text: { en: "Pairs covered: all of them", bn: "কভার হওয়া জোড়া: সবগুলো" } }],
    },
  ],
  learn: [
    { text: { en: "How full combinations are counted", bn: "পূর্ণ কম্বিনেশন কীভাবে গোনা হয়" }, step: 1 },
    { text: { en: "What a pair of values is", bn: "ভ্যালুর জোড়া কী" }, step: 2 },
    { text: { en: "Why a pairwise set is much smaller", bn: "pairwise সেট কেন অনেক ছোট" }, step: 4 },
    { text: { en: "Why you check pair coverage with a script", bn: "কেন স্ক্রিপ্ট দিয়ে কভারেজ যাচাই করবেন" }, step: 5 },
  ],
  recap: {
    en: "Full combinations multiply, so they grow fast. A pairwise set covers every pair of values with far fewer cases. Its size here is an example. Check the coverage with a script.",
    bn: "পূর্ণ কম্বিনেশন গুণ হয়ে দ্রুত বাড়ে। Pairwise সেট অনেক কম কেসে প্রতিটা ভ্যালু-জোড়া কভার করে। এখানে সেটের আকার উদাহরণ। কভারেজ স্ক্রিপ্ট দিয়ে যাচাই করুন।",
  },
};

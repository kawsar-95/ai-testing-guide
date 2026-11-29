import type { VisualDef } from "./defs.ts";

/** The text of the blast-radius visual. Endpoint names, page links and the "items x 6" rule are example numbers. */
export const DEF: VisualDef = {
  id: "blast-radius",
  title: { en: "How far one change reaches", bn: "একটা পরিবর্তন কতদূর পৌঁছায়" },
  promise: {
    en: "Trace one changed function out through callers, endpoints and pages.",
    bn: "একটা বদলানো ফাংশনকে কলার, এন্ডপয়েন্ট আর পেজ পর্যন্ত অনুসরণ করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The diff names a symbol", bn: "ডিফ একটা সিম্বল দেখায়" },
      body: {
        en: "Impact analysis starts from the exact change. In PR #8 the diff changed the symbol checkCustomerLimits.",
        bn: "ইমপ্যাক্ট অ্যানালাইসিস শুরু হয় ঠিক পরিবর্তনটা থেকে। PR #8-এর ডিফে checkCustomerLimits সিম্বলটা বদলেছে।",
      },
      changed: [{ kind: "add", text: { en: "Symbol: checkCustomerLimits", bn: "সিম্বল: checkCustomerLimits" } }],
    },
    {
      title: { en: "Ring 1: directly changed", bn: "রিং 1: সরাসরি পরিবর্তিত" },
      body: {
        en: "The first ring holds what the diff changed. Testing only this ring is the first common mistake: a change can harm other components too.",
        bn: "প্রথম রিংয়ে আছে ডিফ যা বদলেছে। শুধু এটা টেস্ট করা একটা সাধারণ ভুল, কারণ পরিবর্তন অন্য কম্পোনেন্টেরও ক্ষতি করতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Ring 1 marked as changed", bn: "রিং 1 পরিবর্তিত চিহ্নিত" } }],
    },
    {
      title: { en: "Trace the callers", bn: "কলার অনুসরণ করুন" },
      body: {
        en: "Ring 2 holds what calls the changed symbol: 3 callers. Payment and Withdraw light up, although their own code did not change.",
        bn: "রিং 2-তে আছে যারা বদলানো সিম্বলকে কল করে: 3টা কলার। Payment আর Withdraw-এর নিজের কোড না বদলালেও এরা জ্বলে ওঠে।",
      },
      changed: [{ kind: "add", text: { en: "3 callers, 2 with unchanged code", bn: "3 কলার, 2টার কোড অপরিবর্তিত" } }],
    },
    {
      title: { en: "Callers lead to endpoints", bn: "কলার থেকে এন্ডপয়েন্ট" },
      body: {
        en: "Follow each caller to its entry point. The page's report finds 3 endpoints. The endpoint names here are example names.",
        bn: "প্রতিটা কলার থেকে তার এন্ট্রি পয়েন্ট পর্যন্ত যান। পেজের রিপোর্টে 3টা এন্ডপয়েন্ট। এখানকার এন্ডপয়েন্টের নামগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "3 endpoints (example names)", bn: "3 এন্ডপয়েন্ট (উদাহরণ নাম)" } }],
    },
    {
      title: { en: "Endpoints lead to pages", bn: "এন্ডপয়েন্ট থেকে পেজ" },
      body: {
        en: "The endpoints are called by 5 pages. That is 3 callers, 3 endpoints, 5 pages. Which endpoint feeds which page is an example.",
        bn: "এন্ডপয়েন্টগুলো 5টা পেজ থেকে কল হয়। মানে 3 কলার, 3 এন্ডপয়েন্ট, 5 পেজ। কোন এন্ডপয়েন্ট কোন পেজে যায়, সেটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "5 pages", bn: "5 পেজ" } }],
    },
    {
      title: { en: "Ring 3: shared data", bn: "রিং 3: শেয়ার্ড ডেটা" },
      body: {
        en: "Ring 3 is unchanged but risky: it shares data, a lock, a config or a rule, with no traced call. The map names it with its evidence.",
        bn: "রিং 3 অপরিবর্তিত কিন্তু ঝুঁকিপূর্ণ: এটা ডেটা, লক, কনফিগ বা রুল শেয়ার করে, কিন্তু কোনো ট্রেস করা কল নেই। ম্যাপে প্রমাণসহ এর নাম থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Shared data or config", bn: "শেয়ার্ড ডেটা বা কনফিগ" } }],
    },
    {
      title: { en: "Map becomes scenarios", bn: "ম্যাপ থেকে সিনারিও" },
      body: {
        en: "Cover each ring with the six scenario categories. Example numbers: one scenario per category for each item, so items × 6. Use the slider to see it grow.",
        bn: "প্রতিটা রিংকে ছয়টা সিনারিও ক্যাটাগরি দিয়ে কভার করুন। উদাহরণ সংখ্যা: প্রতি আইটেমে প্রতি ক্যাটাগরিতে একটা, মানে আইটেম × 6। স্লাইডার দিয়ে বাড়তে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Scenarios = items × 6 (example)", bn: "সিনারিও = আইটেম × 6 (উদাহরণ)" } }],
    },
    {
      title: { en: "Break it: dynamic call", bn: "ভেঙে দেখুন: ডায়নামিক কল" },
      body: {
        en: "A dynamic call or a string-built path cannot be traced. It goes under Unresolved in the map, so check it by hand.",
        bn: "ডায়নামিক কল বা স্ট্রিং দিয়ে বানানো পাথ ট্রেস করা যায় না। ম্যাপে এটা Unresolved-এ যায়, তাই হাতে যাচাই করুন।",
      },
      changed: [{ kind: "add", text: { en: "Untraced call: Unresolved", bn: "ট্রেস-হীন কল: Unresolved" } }],
    },
  ],
  learn: [
    { text: { en: "What the three rings are", bn: "তিনটা রিং কী কী" }, step: 5 },
    { text: { en: "Why unchanged code needs tests", bn: "অপরিবর্তিত কোডে কেন টেস্ট লাগে" }, step: 2 },
    { text: { en: "How callers lead to endpoints and pages", bn: "কলার থেকে এন্ডপয়েন্ট ও পেজে যাওয়া" }, step: 4 },
    { text: { en: "What a trace cannot see", bn: "ট্রেস কী দেখতে পায় না" }, step: 7 },
  ],
  recap: {
    en: "One changed symbol reached 3 callers, 3 endpoints and 5 pages, and Payment and Withdraw need regression tests without a code change. A dynamic call is listed as Unresolved. Scenario counts are example numbers.",
    bn: "একটা বদলানো সিম্বল 3 কলার, 3 এন্ডপয়েন্ট আর 5 পেজে পৌঁছায়, আর কোড না বদলালেও Payment ও Withdraw-এ regression টেস্ট লাগে। ডায়নামিক কল Unresolved-এ থাকে। সিনারিওর সংখ্যা উদাহরণ।",
  },
};

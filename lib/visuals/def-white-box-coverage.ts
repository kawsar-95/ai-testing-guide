import type { VisualDef } from "./defs.ts";

/** The text of the white-box coverage visual. */
export const DEF: VisualDef = {
  id: "white-box-coverage",
  title: { en: "Coverage climbs, tests add up", bn: "কভারেজ বাড়ে, টেস্ট জোড়া লাগে" },
  promise: {
    en: "Run tests one by one and watch statement coverage climb from 67% to 100% on findSqrt.",
    bn: "টেস্ট একে একে চালান আর দেখুন findSqrt-এ স্টেটমেন্ট কভারেজ 67% থেকে 100%-এ ওঠে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Code with 3 statements", bn: "3টি স্টেটমেন্টের কোড" },
      body: {
        en: "findSqrt has three executable statements: the if, return Math.sqrt(number) and return -1. No test has run yet, so coverage is 0 of 3.",
        bn: "findSqrt-এ তিনটি executable স্টেটমেন্ট আছে: if, return Math.sqrt(number) আর return -1। এখনো কোনো টেস্ট চলেনি, তাই কভারেজ 0 / 3।",
      },
      changed: [
        { kind: "add", text: { en: "3 executable statements", bn: "3টি executable স্টেটমেন্ট" } },
        { kind: "add", text: { en: "Coverage 0 of 3", bn: "কভারেজ 0 / 3" } },
      ],
    },
    {
      title: { en: "Test 1: -36 runs", bn: "টেস্ট 1: -36 চলে" },
      body: {
        en: "Test 1 calls findSqrt(-36). It runs the if and return -1. That is 2 of 3 statements: 67 %.",
        bn: "টেস্ট 1 findSqrt(-36) ডাকে। এটি if আর return -1 চালায়। অর্থাৎ 3টির মধ্যে 2টি স্টেটমেন্ট: 67 %।",
      },
      changed: [
        { kind: "add", text: { en: "Test 1 runs 2 statements", bn: "টেস্ট 1 চালায় 2টি স্টেটমেন্ট" } },
        { kind: "change", text: { en: "Coverage 2 of 3: 67%", bn: "কভারেজ 2 / 3: 67%" } },
      ],
    },
    {
      title: { en: "Still only 67%", bn: "এখনো মাত্র 67%" },
      body: {
        en: "return Math.sqrt(number) never ran. The first return ends the function, so the two returns never run in the same call. One test is not enough.",
        bn: "return Math.sqrt(number) কখনো চলেনি। প্রথম return ফাংশন শেষ করে দেয়, তাই দুটি return একই কলে চলে না। একটি টেস্ট যথেষ্ট নয়।",
      },
      changed: [{ kind: "add", text: { en: "1 statement not run", bn: "1টি স্টেটমেন্ট চলেনি" } }],
    },
    {
      title: { en: "Test 2: 5 finishes it", bn: "টেস্ট 2: 5 শেষ করে" },
      body: {
        en: "Test 2 calls findSqrt(5). It runs the if and return Math.sqrt(number). Together the two tests run all 3 statements: 100 %. The minimum is 2 tests.",
        bn: "টেস্ট 2 findSqrt(5) ডাকে। এটি if আর return Math.sqrt(number) চালায়। দুটি টেস্ট মিলে 3টি স্টেটমেন্টই চালায়: 100 %। সর্বনিম্ন 2টি টেস্ট লাগে।",
      },
      changed: [
        { kind: "add", text: { en: "Test 2 runs the missed return", bn: "টেস্ট 2 বাদ পড়া return চালায়" } },
        { kind: "change", text: { en: "Coverage 3 of 3: 100%", bn: "কভারেজ 3 / 3: 100%" } },
      ],
    },
    {
      title: { en: "Voter code, one test", bn: "ভোটার কোড, একটি টেস্ট" },
      body: {
        en: "The voter check has 8 executable statements. With age 18 it runs 4 of 8 (50 %). Move the slider to add the other tests.",
        bn: "ভোটার চেকে 8টি executable স্টেটমেন্ট আছে। age 18 দিলে চলে 8টির মধ্যে 4টি (50 %)। স্লাইডার সরিয়ে বাকি টেস্ট যোগ করুন।",
      },
      changed: [
        { kind: "add", text: { en: "8 statements, 4 messages", bn: "8টি স্টেটমেন্ট, 4টি বার্তা" } },
        { kind: "change", text: { en: "Coverage 4 of 8: 50%", bn: "কভারেজ 4 / 8: 50%" } },
      ],
    },
    {
      title: { en: "Four tests, 8 of 8", bn: "চারটি টেস্ট, 8 / 8" },
      body: {
        en: "Four tests (age 18, 101, 10 and -1) run 8 of 8 statements. The four messages exclude each other, so 4 tests is the minimum.",
        bn: "চারটি টেস্ট (age 18, 101, 10 আর -1) 8টির মধ্যে 8টি স্টেটমেন্টই চালায়। চারটি বার্তা একসঙ্গে ছাপে না, তাই সর্বনিম্ন 4টি টেস্ট লাগে।",
      },
      changed: [{ kind: "change", text: { en: "Coverage 8 of 8: 100%", bn: "কভারেজ 8 / 8: 100%" } }],
    },
    {
      title: { en: "100% is not bug-free", bn: "100% মানে বাগমুক্ত নয়" },
      body: {
        en: "division(6, 3) runs the one statement: 100 % coverage. But the method fails only when y is 0, so this test misses the bug. 100 % statement coverage cannot guarantee bug-free software.",
        bn: "division(6, 3) একমাত্র স্টেটমেন্টটি চালায়: 100 % কভারেজ। কিন্তু মেথডটি শুধু y 0 হলে ব্যর্থ হয়, তাই এই টেস্ট বাগ ধরে না। 100 % স্টেটমেন্ট কভারেজ বাগমুক্ত হওয়ার নিশ্চয়তা দেয় না।",
      },
      changed: [
        { kind: "add", text: { en: "Bug only when y = 0", bn: "বাগ শুধু y = 0 হলে" } },
        { kind: "change", text: { en: "100%, bug still hidden", bn: "100%, বাগ তবু লুকানো" } },
      ],
    },
  ],
  learn: [
    { text: { en: "How statement coverage is counted", bn: "স্টেটমেন্ট কভারেজ কীভাবে গোনা হয়" }, step: 1 },
    { text: { en: "Why one test can leave a return unrun", bn: "কেন একটি টেস্টে একটি return বাদ পড়তে পারে" }, step: 2 },
    { text: { en: "How tests add up to 100%", bn: "টেস্ট জুড়ে কীভাবে 100% হয়" }, step: 3 },
    { text: { en: "Why 100% is still not bug-free", bn: "100% হলেও কেন বাগমুক্ত নয়" }, step: 6 },
  ],
  recap: {
    en: "Statement coverage is executed statements divided by executable statements. findSqrt needs 2 tests for 100%, the voter check needs 4. Even 100% can hide a bug, such as division by zero.",
    bn: "স্টেটমেন্ট কভারেজ হলো চালানো স্টেটমেন্টকে মোট executable স্টেটমেন্ট দিয়ে ভাগ করা। 100%-এর জন্য findSqrt-এ 2টি, ভোটার চেকে 4টি টেস্ট লাগে। 100%-ও শূন্য দিয়ে ভাগের মতো বাগ লুকাতে পারে।",
  },
};

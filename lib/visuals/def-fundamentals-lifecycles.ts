import type { VisualDef } from "./defs.ts";

/** The text of the TDD visual. The 3 turns and 3 tests at the last step are example numbers. */
export const DEF: VisualDef = {
  id: "fundamentals-lifecycles",
  title: { en: "TDD: test first, then code, then refactor", bn: "TDD: আগে টেস্ট, তারপর কোড, তারপর refactor" },
  promise: {
    en: "Follow one turn of test-driven development, then switch to code first and see what the test no longer proves.",
    bn: "টেস্ট-চালিত ডেভেলপমেন্টের একটা পালা অনুসরণ করুন, তারপর কোড আগে করুন আর দেখুন টেস্ট আর কী প্রমাণ করে না।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write a test first", bn: "আগে একটা টেস্ট লিখুন" },
      body: {
        en: "In TDD the team writes a test first. Test cases guide the coding, not an extensive software design. The code does not exist yet.",
        bn: "TDD-তে টিম আগে একটা টেস্ট লেখে। বিস্তারিত সফটওয়্যার ডিজাইন নয়, টেস্ট কেস কোডিংকে পথ দেখায়। কোড এখনও নেই।",
      },
      changed: [{ kind: "add", text: { en: "A test, before any code", bn: "কোডের আগে একটা টেস্ট" } }],
    },
    {
      title: { en: "Run it: it fails", bn: "চালান: ব্যর্থ হয়" },
      body: {
        en: "There is no code to pass the test, so the test fails. That failure shows the test can catch a missing feature.",
        bn: "টেস্ট পাস করানোর মতো কোড নেই, তাই টেস্ট ব্যর্থ হয়। এই ব্যর্থতা দেখায় টেস্ট একটা অনুপস্থিত ফিচার ধরতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Result: the test fails", bn: "ফল: টেস্ট ব্যর্থ" } }],
    },
    {
      title: { en: "Write the code", bn: "কোড লিখুন" },
      body: {
        en: "Next the team writes the code that passes the test. Only as much code as the test asks for.",
        bn: "এরপর টিম টেস্ট পাস করানোর কোড লেখে। টেস্ট যতটুকু চায়, শুধু ততটুকু কোড।",
      },
      changed: [{ kind: "add", text: { en: "Code that passes the test", bn: "টেস্ট পাস করানো কোড" } }],
    },
    {
      title: { en: "Run it: it passes", bn: "চালান: পাস করে" },
      body: {
        en: "Run the test again. Now it passes. Because it failed first, this pass means the code made the difference.",
        bn: "টেস্ট আবার চালান। এবার পাস করে। আগে ব্যর্থ হয়েছিল, তাই এই পাস মানে কোডই পার্থক্য গড়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Result: fails, then passes", bn: "ফল: আগে ব্যর্থ, পরে পাস" } }],
    },
    {
      title: { en: "Refactor both", bn: "দুটোই refactor করুন" },
      body: {
        en: "Then the team refactors the tests and the code. The tests stay and run again, so they guard the clean-up.",
        bn: "তারপর টিম টেস্ট ও কোড refactor করে। টেস্টগুলো থাকে ও আবার চলে, তাই পরিষ্কার করার সময় তারা পাহারা দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Refactor step", bn: "refactor ধাপ" } }, { kind: "change", text: { en: "Turns done: 1", bn: "শেষ পালা: 1" } }],
    },
    {
      title: { en: "Next test, next turn", bn: "পরের টেস্ট, পরের পালা" },
      body: {
        en: "The loop starts again with a new test, which fails first. Example numbers: three turns give three tests.",
        bn: "নতুন টেস্ট দিয়ে লুপ আবার শুরু হয়, যা আগে ব্যর্থ হয়। নমুনা সংখ্যা: তিন পালায় তিনটা টেস্ট।",
      },
      changed: [{ kind: "add", text: { en: "A second test, failing first", bn: "দ্বিতীয় টেস্ট, আগে ব্যর্থ" } }],
    },
    {
      title: { en: "Keep the tests", bn: "টেস্টগুলো রেখে দিন" },
      body: {
        en: "The automated tests can be kept. They protect the code quality when the code changes later. Try code first: the test is written after the code and never fails first.",
        bn: "অটোমেটেড টেস্ট রেখে দেওয়া যায়। পরে কোড বদলালে তারা কোডের মান রক্ষা করে। কোড আগে করে দেখুন: টেস্ট কোডের পরে লেখা হয়, আগে ব্যর্থ হয় না।",
      },
      changed: [{ kind: "change", text: { en: "3 turns, 3 tests (example)", bn: "3 পালা, 3 টেস্ট (নমুনা)" } }],
    },
  ],
  learn: [
    { text: { en: "TDD order: test, code, refactor", bn: "TDD-র ক্রম: টেস্ট, কোড, refactor" }, step: 4 },
    { text: { en: "Why a test should fail first", bn: "টেস্ট কেন আগে ব্যর্থ হওয়া উচিত" }, step: 1 },
    { text: { en: "What code first gives up", bn: "কোড আগে করলে কী হারায়" }, step: 6 },
    { text: { en: "Why the tests are kept", bn: "টেস্ট কেন রেখে দেওয়া হয়" }, step: 6 },
  ],
  recap: {
    en: "TDD writes a test, then the code that passes it, then refactors both, and loops. A test that failed first proves it can catch a problem. Turn counts here are examples.",
    bn: "TDD আগে টেস্ট লেখে, তারপর তা পাস করানোর কোড, তারপর দুটোই refactor করে, আর লুপ চলে। যে টেস্ট আগে ব্যর্থ হয়েছে, সে সমস্যা ধরতে পারে। পালার সংখ্যা এখানে নমুনা।",
  },
};

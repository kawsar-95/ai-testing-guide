import type { VisualDef } from "./defs.ts";

/** The text of the test pyramid visual. The times in it are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "fundamentals-levels",
  title: { en: "The test pyramid and its run time", bn: "টেস্ট পিরামিড আর তার রান সময়" },
  promise: {
    en: "Move tests from the top layer to the bottom layer and watch the suite get faster.",
    bn: "টেস্ট উপরের লেয়ার থেকে নিচের লেয়ারে সরান আর দেখুন স্যুট দ্রুত হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Three layers", bn: "তিনটা লেয়ার" },
      body: {
        en: "The pyramid has layers: unit, integration, end to end. Each layer is a group of tests. A test in a higher layer has less isolation.",
        bn: "পিরামিডে লেয়ার আছে: unit, integration, end to end। প্রতিটা লেয়ার একদল টেস্ট। উপরের লেয়ারের টেস্টে আইসোলেশন কম।",
      },
      changed: [{ kind: "add", text: { en: "Unit, integration, end to end", bn: "unit, integration, end to end লেয়ার" } }],
    },
    {
      title: { en: "Bottom: many, fast", bn: "নিচে: অনেক, দ্রুত" },
      body: {
        en: "The bottom layer has small, isolated, fast tests. They check a small piece of functionality. There are usually many. Example numbers: 70 tests, 10 ms each.",
        bn: "নিচের লেয়ারে ছোট, isolated, দ্রুত টেস্ট থাকে। তারা functionality-র ছোট অংশ যাচাই করে। সাধারণত অনেক থাকে। নমুনা সংখ্যা: ৭০ টেস্ট, প্রতিটা 10 ms।",
      },
      changed: [{ kind: "add", text: { en: "Unit: many tests, high isolation", bn: "unit: অনেক টেস্ট, বেশি আইসোলেশন" } }],
    },
    {
      title: { en: "Top: few, slow", bn: "উপরে: অল্প, ধীর" },
      body: {
        en: "The top layer has complex, end-to-end tests. They are slower and check a large piece of functionality. There are usually only a few. Example numbers: 10 tests, 30 s each.",
        bn: "উপরের লেয়ারে জটিল, end-to-end টেস্ট থাকে। তারা ধীর এবং functionality-র বড় অংশ যাচাই করে। সাধারণত অল্প কয়েকটা থাকে। নমুনা সংখ্যা: ১০ টেস্ট, প্রতিটা 30 s।",
      },
      changed: [{ kind: "add", text: { en: "End to end: few tests, low isolation", bn: "end to end: অল্প টেস্ট, কম আইসোলেশন" } }],
    },
    {
      title: { en: "Run the suite", bn: "স্যুট চালান" },
      body: {
        en: "Every test costs time. Run time is the sum of count times time per test, layer by layer. Example numbers: 10 ms, 500 ms and 30 s per test.",
        bn: "প্রতিটা টেস্টে সময় লাগে। রান সময় হলো লেয়ার ধরে ধরে সংখ্যা গুণ প্রতি টেস্টের সময়-এর যোগফল। নমুনা সংখ্যা: প্রতি টেস্টে 10 ms, 500 ms আর 30 s।",
      },
      changed: [{ kind: "add", text: { en: "Run time of the whole suite", bn: "পুরো স্যুটের রান সময়" } }],
    },
    {
      title: { en: "Top-heavy is slow", bn: "উপরে ভারী মানে ধীর" },
      body: {
        en: "Drag the slider up: more tests at the top. The suite still has 100 tests, but the run time grows. The tutorial's own advice: if most tests are at the top, the suite is slow.",
        bn: "স্লাইডার উপরে টানুন: উপরে আরও টেস্ট। স্যুটে তবু ১০০ টেস্ট, কিন্তু রান সময় বাড়ে। টিউটোরিয়ালের নিজস্ব পরামর্শ: বেশিরভাগ টেস্ট উপরে থাকলে স্যুট ধীর।",
      },
      changed: [{ kind: "add", text: { en: "Time at the top layer", bn: "উপরের লেয়ারে সময়" } }, { kind: "change", text: { en: "Slider up: run time up", bn: "স্লাইডার উপরে: সময় বেশি" } }],
    },
    {
      title: { en: "Move checks down", bn: "চেক নিচে সরান" },
      body: {
        en: "Drag the slider down: the same 100 tests, but more of them are unit tests. The run time falls. The tutorial's own advice: move checks to a lower layer where you can.",
        bn: "স্লাইডার নিচে টানুন: একই ১০০ টেস্ট, কিন্তু বেশি টেস্ট unit। রান সময় কমে। টিউটোরিয়ালের নিজস্ব পরামর্শ: যেখানে পারেন, চেক নিচের লেয়ারে সরান।",
      },
      changed: [{ kind: "change", text: { en: "Slider down: run time down", bn: "স্লাইডার নিচে: সময় কম" } }],
    },
  ],
  learn: [
    { text: { en: "The three layers of the pyramid", bn: "পিরামিডের তিনটা লেয়ার" }, step: 0 },
    { text: { en: "Why the bottom has many tests", bn: "নিচে কেন অনেক টেস্ট" }, step: 1 },
    { text: { en: "Why the top has only a few", bn: "উপরে কেন অল্প টেস্ট" }, step: 2 },
    { text: { en: "How suite run time adds up", bn: "স্যুটের রান সময় কীভাবে যোগ হয়" }, step: 3 },
    { text: { en: "Why a top-heavy suite is slow", bn: "উপরে ভারী স্যুট কেন ধীর" }, step: 4 },
  ],
  recap: {
    en: "A higher layer has less isolation and takes longer to run, so the pyramid has many tests at the bottom and few at the top. The times here are example numbers, not measured.",
    bn: "উপরের লেয়ারে আইসোলেশন কম আর চালাতে বেশি সময় লাগে, তাই পিরামিডের নিচে অনেক টেস্ট আর উপরে অল্প। এখানকার সময়গুলো নমুনা সংখ্যা, মাপা নয়।",
  },
};

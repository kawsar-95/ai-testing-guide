import type { VisualDef } from "./defs.ts";

/** The text of the problem-solving visual. */
export const DEF: VisualDef = {
  id: "problem-solving-patterns",
  title: { en: "Small problems, sharp traps", bn: "ছোট সমস্যা, ধারালো ফাঁদ" },
  promise: {
    en: "Sort [10, 9, 1, 100] two ways, then count words in a Map, find a duplicate with a Set, and meet the code-unit trap.",
    bn: "[10, 9, 1, 100] দুই উপায়ে সাজান, তারপর Map-এ শব্দ গুনুন, Set দিয়ে duplicate খুঁজুন, আর code unit-এর ফাঁদ দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Four numbers", bn: "চারটা সংখ্যা" },
      body: {
        en: "A test has an array of numbers: 10, 9, 1 and 100. Two neighbouring pairs are out of order: 10 before 9, and 9 before 1. Sort it.",
        bn: "একটা টেস্টে সংখ্যার একটা array আছে: 10, 9, 1 আর 100। দুটো পাশাপাশি জোড়া ক্রমহীন: 9-এর আগে 10, আর 1-এর আগে 9। এটা সাজান।",
      },
      changed: [{ kind: "add", text: { en: "Array [10, 9, 1, 100]", bn: "অ্যারে [10, 9, 1, 100]" } }],
    },
    {
      title: { en: "Default sort is text", bn: "ডিফল্ট sort টেক্সট" },
      body: {
        en: "By default sort() converts the elements to strings and compares those, so “100” comes before “9”. It also changes the array itself. Try the switch.",
        bn: "ডিফল্টভাবে sort() element-গুলোকে string বানিয়ে তুলনা করে, তাই “100” আসে “9”-এর আগে। এটা array-টাকেই বদলে দেয়। সুইচ চেপে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "sort() works in place", bn: "sort() নিজের array-তেই কাজ করে" } }, { kind: "change", text: { en: "Result: 1, 10, 100, 9", bn: "ফল: 1, 10, 100, 9" } }],
    },
    {
      title: { en: "Compare function a - b", bn: "তুলনা function a - b" },
      body: {
        en: "For numbers, give sort() a compare function (a, b) => a - b. A negative result puts a first; a positive one puts a after b. 10 - 9 is 1, so 9 goes first.",
        bn: "Number-এর জন্য sort()-কে compare function (a, b) => a - b দিন। ফল negative হলে a আগে বসে; positive হলে a বসে b-এর পরে। 10 - 9 হলো 1, তাই 9 আগে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Compare function a - b", bn: "তুলনা function a - b" } }, { kind: "change", text: { en: "Result: 1, 9, 10, 100", bn: "ফল: 1, 9, 10, 100" } }],
    },
    {
      title: { en: "toSorted keeps the input", bn: "toSorted ইনপুট রাখে" },
      body: {
        en: "toSorted() is the copying version: it returns a new, sorted array and leaves the original alone. Use it when the caller still needs the input.",
        bn: "toSorted() হলো copy করা version: এটা একটা নতুন, সাজানো array দেয় আর আসল array-টা অক্ষত রাখে। যিনি call করছেন তাঁর input লাগলে এটা ব্যবহার করুন।",
      },
      changed: [{ kind: "add", text: { en: "New sorted array (a copy)", bn: "নতুন সাজানো array (copy)" } }, { kind: "change", text: { en: "Input stays [10, 9, 1, 100]", bn: "input থাকে [10, 9, 1, 100]" } }],
    },
    {
      title: { en: "Count in a Map", bn: "Map-এ গণনা" },
      body: {
        en: "A Map keeps each word as a key and its count as the value. Without toLowerCase(), “Test”, “test” and “TEST” are three different keys: five words make five keys.",
        bn: "Map প্রতিটা শব্দকে key আর তার গণনাকে value হিসেবে রাখে। toLowerCase() ছাড়া “Test”, “test” আর “TEST” তিনটা আলাদা key: পাঁচটা শব্দে পাঁচটা key।",
      },
      changed: [{ kind: "add", text: { en: "Map with 5 keys", bn: "৫টা key-সহ Map" } }],
    },
    {
      title: { en: "Lowercase first", bn: "আগে ছোট হাতের" },
      body: {
        en: "Lower-case the text first with toLowerCase(), so Test and test count as one word. The same five words now make three keys, and test counts 3.",
        bn: "আগে toLowerCase() দিয়ে text ছোট হাতের করুন, যাতে Test আর test একই শব্দ হিসেবে গোনা হয়। একই পাঁচ শব্দে এখন তিনটা key, আর test-এর গণনা 3।",
      },
      changed: [{ kind: "add", text: { en: "toLowerCase() before counting", bn: "গোনার আগে toLowerCase()" } }, { kind: "change", text: { en: "Map shrinks from 5 keys to 3", bn: "Map ৫ key থেকে ৩ key-তে নামে" } }],
    },
    {
      title: { en: "Set finds a duplicate", bn: "Set duplicate খোঁজে" },
      body: {
        en: "firstDuplicate() adds each item to a Set and returns the first item that is already in it. In [3, 1, 4, 1, 5, 3] it stops at the 4th item, 1.",
        bn: "firstDuplicate() প্রতিটা item একটা Set-এ রাখে, আর যে item আগে থেকেই আছে প্রথম এমন item ফেরত দেয়। [3, 1, 4, 1, 5, 3]-এ এটা ৪র্থ item 1-এ থামে।",
      },
      changed: [{ kind: "add", text: { en: "Set of seen items", bn: "দেখা item-এর Set" } }, { kind: "add", text: { en: "Returns 1 after 4 of 6", bn: "৬টার ৪টা দেখে 1 ফেরত" } }],
    },
    {
      title: { en: "Code units, not letters", bn: "code unit, অক্ষর নয়" },
      body: {
        en: "length counts UTF-16 code units, not the letters a reader sees. The Bangla letter কি prints length 2. split(\"\") cuts by code units too, so reversing puts the vowel sign first.",
        bn: "length UTF-16 code unit গোনে, পাঠকের দেখা অক্ষর নয়। বাংলা অক্ষর কি-এর length 2। split(\"\")-ও code unit ধরে কাটে, তাই উল্টালে কারচিহ্ন আগে চলে আসে।",
      },
      changed: [{ kind: "add", text: { en: "length 2 for one letter", bn: "একটা অক্ষরে length 2" } }, { kind: "add", text: { en: "Reversed text: ◌িক", bn: "উল্টানো text: ◌িক" } }],
    },
  ],
  learn: [
    { text: { en: "Why the default sort puts 100 before 9", bn: "ডিফল্ট sort কেন 100-কে 9-এর আগে রাখে" }, step: 1 },
    { text: { en: "How a - b orders numbers", bn: "a - b কীভাবে সংখ্যা সাজায়" }, step: 2 },
    { text: { en: "Why toSorted() keeps the input", bn: "toSorted() কেন input অক্ষত রাখে" }, step: 3 },
    { text: { en: "Why toLowerCase() merges Test and test", bn: "toLowerCase() কেন Test আর test মেলায়" }, step: 5 },
    { text: { en: "Why length can differ from the letters seen", bn: "length কেন দেখা অক্ষরের সাথে মেলে না" }, step: 7 },
  ],
  recap: {
    en: "The default sort compares strings: [10, 9, 1, 100] gives [1, 10, 100, 9], and a - b gives [1, 9, 10, 100]. A Map counts, a Set finds duplicates, and length counts code units.",
    bn: "ডিফল্ট sort string তুলনা করে: [10, 9, 1, 100] থেকে হয় [1, 10, 100, 9], আর a - b দিলে [1, 9, 10, 100]। Map গোনে, Set duplicate খোঁজে, আর length code unit গোনে।",
  },
};

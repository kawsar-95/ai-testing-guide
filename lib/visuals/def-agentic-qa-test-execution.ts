import type { VisualDef } from "./defs.ts";

/** The text of the "One failure, three layers" visual. The amounts are example numbers. */
export const DEF: VisualDef = {
  id: "agentic-qa-test-execution",
  title: { en: "One failure, three layers", bn: "একটা ব্যর্থতা, তিনটা স্তর" },
  promise: {
    en: "Check the same cash-out result on the page, the API, and the database, and see which layer is the first to go wrong.",
    bn: "একই cash-out ফলাফল পেজ, API আর ডেটাবেসে মিলিয়ে দেখুন, আর দেখুন কোন স্তর প্রথমে ভুল করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Snapshot gives refs", bn: "স্ন্যাপশট ref দেয়" },
      body: {
        en: "The agent runs agent-browser snapshot. Each element on the page gets a ref, such as @e1. It also saves the run facts: time, environment, build, and test user.",
        bn: "এজেন্ট agent-browser snapshot চালায়। পেজের প্রতিটা এলিমেন্ট একটা ref পায়, যেমন @e1। সে রান-এর তথ্যও রাখে: সময়, এনভায়রনমেন্ট, বিল্ড ও টেস্ট ব্যবহারকারী।",
      },
      changed: [{ kind: "add", text: { en: "Ref @e1 on the page", bn: "পেজে ref @e1" } }, { kind: "add", text: { en: "Evidence: run facts", bn: "প্রমাণ: রান-এর তথ্য" } }],
    },
    {
      title: { en: "Click a ref", bn: "একটা ref-এ ক্লিক" },
      body: {
        en: "The agent acts on a ref from that snapshot: click @e1, the cash-out button. The expected result is 500 (example numbers, not from the page).",
        bn: "এজেন্ট ওই স্ন্যাপশটের একটা ref-এ কাজ করে: click @e1, cash-out বোতাম। প্রত্যাশিত ফলাফল 500 (উদাহরণ সংখ্যা, পেজের নয়)।",
      },
      changed: [{ kind: "add", text: { en: "click @e1, expected 500", bn: "click @e1, প্রত্যাশিত 500" } }],
    },
    {
      title: { en: "The ref goes stale", bn: "ref পুরোনো হয়ে যায়" },
      body: {
        en: "The page changed after the click. A ref is only good for the page it came from, so @e1 is now stale. The agent takes a new snapshot.",
        bn: "ক্লিকের পরে পেজ বদলে গেছে। ref শুধু যে পেজ থেকে এসেছে তার জন্য ঠিক, তাই @e1 এখন পুরোনো। এজেন্ট নতুন স্ন্যাপশট নেয়।",
      },
      changed: [{ kind: "change", text: { en: "Old @e1 is stale", bn: "পুরোনো @e1 অচল" } }, { kind: "add", text: { en: "New snapshot, new refs", bn: "নতুন স্ন্যাপশট, নতুন ref" } }],
    },
    {
      title: { en: "Read the UI", bn: "UI পড়ুন" },
      body: {
        en: "Layer one: read the visible result from the fresh snapshot. The page says 500, a good screen. The agent saves a screenshot and the console log.",
        bn: "প্রথম স্তর: নতুন স্ন্যাপশট থেকে দেখা ফলাফল পড়ুন। পেজ বলছে 500, একটা ভালো স্ক্রিন। এজেন্ট স্ক্রিনশট ও কনসোল লগ রাখে।",
      },
      changed: [{ kind: "add", text: { en: "UI shows 500", bn: "UI দেখায় 500" } }, { kind: "add", text: { en: "Screenshot, console log", bn: "স্ক্রিনশট, কনসোল লগ" } }],
    },
    {
      title: { en: "Ask the API", bn: "API-কে জিজ্ঞেস করুন" },
      body: {
        en: "Layer two: call the endpoint that returns the same data, for example with curl, and compare. Use the switch to make the API return a wrong amount. The network log is saved.",
        bn: "দ্বিতীয় স্তর: একই ডেটা ফেরত দেয় এমন endpoint-এ curl দিয়ে call করুন ও মিলিয়ে দেখুন। সুইচ দিয়ে API-কে ভুল পরিমাণ ফেরত দিতে বলুন। নেটওয়ার্ক লগ রাখা হয়।",
      },
      changed: [{ kind: "add", text: { en: "API answer, compared", bn: "API-র উত্তর, মেলানো" } }, { kind: "add", text: { en: "Evidence: network log", bn: "প্রমাণ: নেটওয়ার্ক লগ" } }],
    },
    {
      title: { en: "Read the stored row", bn: "জমা সারি পড়ুন" },
      body: {
        en: "Layer three: one read-only SELECT on the database, in a test environment. Compare the row with the page and the API. The query and its rows are saved.",
        bn: "তৃতীয় স্তর: টেস্ট এনভায়রনমেন্টে ডেটাবেসে একটা read-only SELECT। সারিটা পেজ ও API-র সাথে মেলান। কোয়েরি ও তার সারি রাখা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Stored row, compared", bn: "জমা সারি, মেলানো" } }, { kind: "add", text: { en: "Evidence: database rows", bn: "প্রমাণ: ডেটাবেস সারি" } }],
    },
    {
      title: { en: "Find the first wrong layer", bn: "প্রথম ভুল স্তর খুঁজুন" },
      body: {
        en: "Ask where the result first goes wrong. API wrong: API or business logic. API and page agree but the row is wrong: data. All three agree: pass. A good screen alone proved nothing.",
        bn: "জিজ্ঞেস করুন ফলাফল প্রথম কোথায় ভুল হয়। API ভুল: API বা বিজনেস লজিক। API ও পেজ মেলে কিন্তু সারি ভুল: ডেটা। তিনটা মিললে পাস। শুধু ভালো স্ক্রিন কিছু প্রমাণ করেনি।",
      },
      changed: [{ kind: "change", text: { en: "First wrong layer marked", bn: "প্রথম ভুল স্তর চিহ্নিত" } }],
    },
    {
      title: { en: "Repeat in a fresh session", bn: "নতুন সেশনে আবার" },
      body: {
        en: "Before a report, repeat the steps in a fresh session. If the wrong value comes back, it is a defect. If not, it may be a false alarm or a setup problem.",
        bn: "রিপোর্টের আগে নতুন সেশনে ধাপগুলো আবার করুন। ভুল মান ফিরে এলে সেটা ডিফেক্ট। না এলে হতে পারে ভুল সতর্কতা বা সেটআপের সমস্যা।",
      },
      changed: [{ kind: "add", text: { en: "Repeats: defect, not false alarm", bn: "আবার হয়: ডিফেক্ট" } }],
    },
  ],
  learn: [
    { text: { en: "A ref is valid only for its snapshot", bn: "ref শুধু তার স্ন্যাপশটের জন্য ঠিক" }, step: 2 },
    { text: { en: "Check the UI, the API and the database", bn: "UI, API আর ডেটাবেস তিনটাই দেখুন" }, step: 5 },
    { text: { en: "A good screen does not prove the data is right", bn: "ভালো স্ক্রিন মানে ডেটা ঠিক, তা নয়" }, step: 6 },
    { text: { en: "Repeat in a fresh session before you report", bn: "রিপোর্টের আগে নতুন সেশনে আবার করুন" }, step: 7 },
  ],
  recap: {
    en: "A good screen does not prove the data is right. The first layer that disagrees points to the cause. Repeat in a fresh session before you report. Amounts are example numbers.",
    bn: "ভালো স্ক্রিন মানে ডেটা ঠিক, তা নয়। যে স্তর প্রথমে মেলে না সেটাই কারণের দিকে ইঙ্গিত করে। রিপোর্টের আগে নতুন সেশনে আবার করুন। পরিমাণগুলো উদাহরণ সংখ্যা।",
  },
};

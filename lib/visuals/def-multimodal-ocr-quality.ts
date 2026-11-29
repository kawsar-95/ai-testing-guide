import type { VisualDef } from "./defs.ts";

/** The text of the multimodal OCR quality visual. The invoice values (besides 45.60) and the quality scale are example numbers. */
export const DEF: VisualDef = {
  id: "multimodal-ocr-quality",
  title: { en: "One wrong character fails the field", bn: "একটা ভুল অক্ষরেই ফিল্ড ব্যর্থ" },
  promise: {
    en: "Degrade the image and watch the OCR error rate climb, field by field.",
    bn: "ছবির মান কমান আর দেখুন প্রতিটা ফিল্ডে OCR ত্রুটির হার বাড়ছে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Clean invoice read", bn: "পরিষ্কার ইনভয়েস পড়া" },
      body: {
        en: "The test has an image and a labelled set of expected values. The model extracts the fields, and each one is compared with its expected value. On a clean image all match.",
        bn: "টেস্টে একটা ছবি আর প্রত্যাশিত মানের একটা labelled set আছে। model ফিল্ডগুলো বের করে, আর প্রতিটা প্রত্যাশিত মানের সাথে তুলনা হয়। পরিষ্কার ছবিতে সব মিলে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Three fields, all match", bn: "তিনটা ফিল্ড, সব মেলে" } }],
    },
    {
      title: { en: "One digit misread", bn: "একটা অঙ্ক ভুল পড়া" },
      body: {
        en: "The page's example: 45.60 is read as 4S.60. The reasoning on top of it can be fine, so the answer looks confident and the wrong character stays hidden. Example numbers for the other fields.",
        bn: "পেজের উদাহরণ: 45.60 পড়া হলো 4S.60। এর উপরের যুক্তি ঠিক থাকতে পারে, তাই উত্তর confident দেখায় আর ভুল অক্ষর লুকিয়ে থাকে। অন্য ফিল্ডের সংখ্যা নমুনা।",
      },
      changed: [{ kind: "change", text: { en: "total: 45.60 becomes 4S.60", bn: "total: 45.60 হলো 4S.60" } }],
    },
    {
      title: { en: "Error rate per field", bn: "ফিল্ডপ্রতি ত্রুটির হার" },
      body: {
        en: "Character error rate is the wrong characters divided by the length of the expected value. 4S.60 has 1 wrong character of 5, so 0.20. Move the slider to degrade the image: example scale.",
        bn: "character error rate হলো ভুল অক্ষর ভাগ প্রত্যাশিত মানের দৈর্ঘ্য। 4S.60-তে ৫টার মধ্যে ১টা ভুল, তাই 0.20। স্লাইডার সরিয়ে ছবি খারাপ করুন: নমুনা স্কেল।",
      },
      changed: [{ kind: "add", text: { en: "Error rate bar: 1 / 5 = 0.20", bn: "ত্রুটির হার: 1 / 5 = 0.20" } }],
    },
    {
      title: { en: "A limit per field", bn: "ফিল্ডপ্রতি সীমা" },
      body: {
        en: "A single wrong character in a serial is a total failure for that field. So the threshold is per field and often zero. A field passes only if its error rate is at or under its limit.",
        bn: "serial-এ একটা ভুল অক্ষর সেই ফিল্ডের মোট ব্যর্থতা। তাই threshold প্রতি ফিল্ডে আলাদা আর প্রায়ই শূন্য। ত্রুটির হার সীমার সমান বা কম হলেই ফিল্ড পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Limit 0 on every field", bn: "প্রতি ফিল্ডে সীমা 0" } }, { kind: "change", text: { en: "total fails at 0.20", bn: "total 0.20-তে ব্যর্থ" } }],
    },
    {
      title: { en: "Same image, two questions", bn: "একই ছবি, দুই প্রশ্ন" },
      body: {
        en: "To test instruction following, ask two different questions about one image. Expect two different answers, each correct. A model that gives the same answer to both is not reading the question.",
        bn: "নির্দেশনা অনুসরণ টেস্ট করতে একই ছবি নিয়ে দুটো আলাদা প্রশ্ন করুন। আশা করুন দুটো আলাদা উত্তর, দুটোই সঠিক। দুটোতে একই উত্তর দিলে model প্রশ্ন পড়ছে না।",
      },
      changed: [{ kind: "add", text: { en: "Question A and question B", bn: "প্রশ্ন A আর প্রশ্ন B" } }, { kind: "add", text: { en: "Two different answers", bn: "দুটো আলাদা উত্তর" } }],
    },
    {
      title: { en: "Name the value", bn: "মানের নাম দিন" },
      body: {
        en: "A chart test does not say describe the chart. It names the value: the highest month and its revenue. The page's answer is March, 120. A lovely description with a wrong value fails. Other months are examples.",
        bn: "চার্ট টেস্টে বলা হয় না চার্টটা বর্ণনা করো। মান নাম ধরে চাওয়া হয়: সর্বোচ্চ মাস আর তার আয়। পেজের উত্তর March, 120। সুন্দর বর্ণনা কিন্তু ভুল মান হলে ফেইল। অন্য মাসগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Chart question names a value", bn: "চার্টের প্রশ্নে মানের নাম" } }],
    },
    {
      title: { en: "Not on the receipt", bn: "রসিদে নেই" },
      body: {
        en: "The not-found test: a receipt with no expiry date, and the question asks for one. The model should say there is no expiry date. Inventing a date is the confident invention. Example date shown.",
        bn: "not-found টেস্ট: মেয়াদের তারিখ নেই এমন একটা রসিদ, অথচ প্রশ্নে তারিখ চাওয়া হয়। model-এর বলা উচিত মেয়াদের তারিখ নেই। তারিখ বানানো মানে আত্মবিশ্বাসী বানানো। তারিখটা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Honest answer: not on receipt", bn: "সৎ উত্তর: রসিদে নেই" } }, { kind: "add", text: { en: "Invented date fails", bn: "বানানো তারিখ ব্যর্থ" } }],
    },
    {
      title: { en: "Degraded copies", bn: "খারাপ মানের কপি" },
      body: {
        en: "The vision docs warn that low-quality, rotated or heavily compressed images can cause mistakes, so keep degraded copies of your fixtures. Move the slider: more loss, more wrong characters. Example scale.",
        bn: "vision ডক সতর্ক করে নিম্নমানের, ঘোরানো বা ভারী compress করা ছবিতে ভুল হতে পারে, তাই fixture-এর খারাপ মানের কপিও রাখুন। স্লাইডার সরান: বেশি ক্ষতি, বেশি ভুল অক্ষর। নমুনা স্কেল।",
      },
      changed: [{ kind: "add", text: { en: "Wrong characters by quality loss", bn: "মান কমার সাথে ভুল অক্ষর" } }, { kind: "change", text: { en: "More loss, fewer fields pass", bn: "বেশি ক্ষতি, কম ফিল্ড পাস" } }],
    },
  ],
  learn: [
    { text: { en: "How character error rate is worked out", bn: "character error rate কীভাবে হিসাব হয়" }, step: 2 },
    { text: { en: "Why one wrong character fails a field", bn: "একটা ভুল অক্ষরে কেন ফিল্ড ব্যর্থ হয়" }, step: 3 },
    { text: { en: "Why one image gets two questions", bn: "কেন একই ছবিতে দুটো প্রশ্ন করা হয়" }, step: 4 },
    { text: { en: "What a not-found test expects", bn: "not-found টেস্ট কী আশা করে" }, step: 6 },
    { text: { en: "Why you keep degraded fixture copies", bn: "কেন খারাপ মানের fixture কপি রাখবেন" }, step: 7 },
  ],
  recap: {
    en: "Score the extracted values per field. One wrong character, like 4S.60 for 45.60, fails a field with a limit of zero, and worse images add more errors. The invoice values and the quality scale are example numbers.",
    bn: "বের করা মান ফিল্ড ধরে স্কোর করুন। 45.60-এর জায়গায় 4S.60-এর মতো একটা ভুল অক্ষর শূন্য সীমার ফিল্ড ব্যর্থ করে, আর খারাপ ছবিতে ভুল বাড়ে। ইনভয়েসের মান আর মানের স্কেল নমুনা সংখ্যা।",
  },
};

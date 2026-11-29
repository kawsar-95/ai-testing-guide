import type { VisualDef } from "./defs.ts";

/** The text of the three-point estimate visual. The 2, 4 and 8 days are the page's checkout example. */
export const DEF: VisualDef = {
  id: "fundamentals-planning",
  title: { en: "A three-point estimate, with its error", bn: "তিন-পয়েন্ট এস্টিমেট ও তার ত্রুটি" },
  promise: {
    en: "Give a best, a likely and a worst case. Then move the worst case and see E and its range change.",
    bn: "সেরা, সম্ভাব্য আর সবচেয়ে খারাপ কেস দিন। তারপর খারাপ কেস সরিয়ে দেখুন E ও তার সীমা কীভাবে বদলায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Split into tasks", bn: "কাজ ছোট করুন" },
      body: {
        en: "Small tasks are usually estimated more accurately than large tasks. So split a large task into small tasks, and estimate each one.",
        bn: "ছোট কাজ সাধারণত বড় কাজের চেয়ে বেশি সঠিকভাবে এস্টিমেট হয়। তাই বড় কাজকে ছোট কাজে ভাগ করুন, আর প্রতিটা আলাদা এস্টিমেট করুন।",
      },
      changed: [{ kind: "add", text: { en: "Big task split into small tasks", bn: "বড় কাজ ভেঙে ছোট কাজ" } }],
    },
    {
      title: { en: "Best case a", bn: "সেরা কেস a" },
      body: {
        en: "Take one small task: checkout testing. An expert gives three values. The most optimistic estimate is a. Here a is 2 days.",
        bn: "একটা ছোট কাজ নিন: checkout টেস্টিং। একজন expert তিনটা মান দেন। সবচেয়ে আশাবাদী এস্টিমেট হলো a। এখানে a হলো 2 দিন।",
      },
      changed: [{ kind: "add", text: { en: "a = 2 days (best case)", bn: "a = 2 দিন (সেরা কেস)" } }],
    },
    {
      title: { en: "Likely case m", bn: "সম্ভাব্য কেস m" },
      body: {
        en: "The most likely estimate is m. Here m is 4 days. In the formula, m counts four times, so its bar is thicker.",
        bn: "সবচেয়ে সম্ভাব্য এস্টিমেট হলো m। এখানে m হলো 4 দিন। ফর্মুলায় m চার বার গোনা হয়, তাই এর বার মোটা।",
      },
      changed: [{ kind: "add", text: { en: "m = 4 days, counted 4 times", bn: "m = 4 দিন, চার বার গোনা" } }],
    },
    {
      title: { en: "Worst case b", bn: "খারাপ কেস b" },
      body: {
        en: "The most pessimistic estimate is b. Here b is 8 days. Drag the slider to try another b. The slider range, 5 to 12 days, is example numbers.",
        bn: "সবচেয়ে হতাশাবাদী এস্টিমেট হলো b। এখানে b হলো 8 দিন। স্লাইডার টেনে অন্য b দেখুন। স্লাইডারের সীমা, 5 থেকে 12 দিন, নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "b = 8 days (worst case)", bn: "b = 8 দিন (খারাপ কেস)" } }],
    },
    {
      title: { en: "Weighted mean E", bn: "ওজনযুক্ত গড় E" },
      body: {
        en: "E is the weighted mean: E = (a + 4 × m + b) / 6. For 2, 4 and 8 this is 26 / 6 = 4.33 days.",
        bn: "E হলো ওজনযুক্ত গড়: E = (a + 4 × m + b) / 6। 2, 4 ও 8-এর জন্য এটা 26 / 6 = 4.33 দিন।",
      },
      changed: [{ kind: "add", text: { en: "E = 4.33 days", bn: "E = 4.33 দিন" } }],
    },
    {
      title: { en: "Error band SD", bn: "ত্রুটির ব্যান্ড SD" },
      body: {
        en: "SD = (b − a) / 6 is the measurement error. Here SD is 1 day, so the estimate is 4.33 ± 1: about 3.3 to 5.3 days.",
        bn: "SD = (b − a) / 6 হলো মাপার ত্রুটি। এখানে SD 1 দিন, তাই এস্টিমেট 4.33 ± 1: প্রায় 3.3 থেকে 5.3 দিন।",
      },
      changed: [{ kind: "add", text: { en: "SD = 1 day", bn: "SD = 1 দিন" } }, { kind: "add", text: { en: "Range 3.33 to 5.33", bn: "সীমা 3.33 থেকে 5.33" } }],
    },
    {
      title: { en: "Break it: b grows", bn: "ভাঙুন: b বাড়ে" },
      body: {
        en: "Drag b up. E rises a little and the band gets wider, because SD uses b − a. The likely value m still counts four times.",
        bn: "b বাড়িয়ে দেখুন। E সামান্য বাড়ে আর ব্যান্ড চওড়া হয়, কারণ SD-তে b − a আছে। সম্ভাব্য মান m তবু চার বার গোনা হয়।",
      },
      changed: [{ kind: "change", text: { en: "Bigger b: E up, band wider", bn: "বড় b: E বাড়ে, ব্যান্ড চওড়া" } }],
    },
  ],
  learn: [
    { text: { en: "Why you split big tasks", bn: "বড় কাজ কেন ভাগ করবেন" }, step: 0 },
    { text: { en: "What a, m and b mean", bn: "a, m ও b মানে কী" }, step: 3 },
    { text: { en: "How E is a weighted mean", bn: "E কীভাবে ওজনযুক্ত গড়" }, step: 4 },
    { text: { en: "What SD tells you", bn: "SD কী জানায়" }, step: 5 },
    { text: { en: "How a long worst case moves E", bn: "লম্বা খারাপ কেস E-কে কীভাবে সরায়" }, step: 6 },
  ],
  recap: {
    en: "Give an estimate and its range together: E = (a + 4m + b) / 6 and SD = (b − a) / 6. For 2, 4 and 8 days that is 4.33 ± 1. The days are the page's checkout example.",
    bn: "এস্টিমেট আর তার সীমা একসাথে দিন: E = (a + 4m + b) / 6 ও SD = (b − a) / 6। 2, 4 ও 8 দিনে সেটা 4.33 ± 1। দিনগুলো পেজের checkout উদাহরণ।",
  },
};

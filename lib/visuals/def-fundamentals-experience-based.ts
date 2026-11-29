import type { VisualDef } from "./defs.ts";

/** The text of the exploratory-session visual. The cycle length of 10 minutes is an example number. */
export const DEF: VisualDef = {
  id: "fundamentals-experience-based",
  title: { en: "An exploratory testing session", bn: "একটা exploratory testing সেশন" },
  promise: {
    en: "Run a time-boxed session with a charter and see each result shape the next test.",
    bn: "চার্টারসহ সময়ে বাঁধা একটা সেশন চালান আর দেখুন প্রতিটা ফল পরের টেস্ট কীভাবে গড়ে দেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write a charter", bn: "চার্টার লিখুন" },
      body: {
        en: "The session starts with a test charter: a mission statement for the session. The page's example is the password reset flow with expired and reused links. The time box is 60 minutes.",
        bn: "সেশন শুরু হয় একটা test charter দিয়ে, যা সেশনের mission statement। পেজের উদাহরণ হলো মেয়াদ-শেষ ও আবার-ব্যবহার-করা লিংক সহ password reset flow। time box 60 মিনিট।",
      },
      changed: [{ kind: "add", text: { en: "Test charter and a time box", bn: "টেস্ট চার্টার ও time box" } }],
    },
    {
      title: { en: "Explore the app", bn: "অ্যাপ ঘুরে দেখুন" },
      body: {
        en: "The tester uses the app and learns about the test object. Exploratory testing has three aims: learn more, go deeper with focused tests, and test areas that nobody tested yet.",
        bn: "টেস্টার অ্যাপটা ব্যবহার করে test object সম্পর্কে শেখেন। এর তিনটি লক্ষ্য: আরও জানা, focused test দিয়ে গভীরে যাওয়া, আর যে জায়গা কেউ test করেনি সেখানে test করা।",
      },
      changed: [{ kind: "add", text: { en: "Tester explores the app", bn: "টেস্টার অ্যাপ ঘুরে দেখেন" } }],
    },
    {
      title: { en: "Notice something odd", bn: "অদ্ভুত কিছু খেয়াল করুন" },
      body: {
        en: "Learning happens during the session. The tester sees something odd, and a new question appears. Designing and running tests happen at the same time, not in separate phases.",
        bn: "শেখা সেশনের মধ্যেই হয়। টেস্টার অদ্ভুত কিছু দেখেন, আর একটা নতুন প্রশ্ন আসে। test design ও run একই সময়ে হয়, আলাদা আলাদা ধাপে নয়।",
      },
      changed: [{ kind: "add", text: { en: "Something odd", bn: "অদ্ভুত কিছু" } }, { kind: "change", text: { en: "Cycle 1 done", bn: "চক্র 1 শেষ" } }],
    },
    {
      title: { en: "Test it, take notes", bn: "টেস্ট করুন, নোট নিন" },
      body: {
        en: "The tester designs a focused test from the odd thing and runs it. A test session sheet can hold the steps taken and the discoveries made. Light notes are the key documentation.",
        bn: "টেস্টার অদ্ভুত জিনিসটা থেকে একটা focused test বানিয়ে চালান। test session sheet-এ নেওয়া ধাপ আর পাওয়া discovery লেখা যায়। হালকা নোটই আসল documentation।",
      },
      changed: [{ kind: "add", text: { en: "Test session sheet", bn: "শিট: test session sheet" } }, { kind: "change", text: { en: "One note for each cycle", bn: "প্রতি চক্রে একটা নোট" } }],
    },
    {
      title: { en: "Results steer the next test", bn: "ফল পরের টেস্ট ঠিক করে" },
      body: {
        en: "The result of one test shapes the next test. The path is built while testing. Example numbers: one cycle takes 10 minutes and leaves one note.",
        bn: "একটা test-এর ফল পরের test গড়ে দেয়। পথটা তৈরি হয় testing চলাকালেই। উদাহরণ সংখ্যা: একটা চক্রে 10 মিনিট লাগে আর একটা নোট থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Loop: result, then next test", bn: "লুপ: ফল, তারপর পরের টেস্ট" } }, { kind: "change", text: { en: "More cycles done", bn: "আরও চক্র শেষ" } }],
    },
    {
      title: { en: "The time box ends", bn: "time box শেষ হয়" },
      body: {
        en: "The session has a fixed length, so it stops when the time box is over. A longer box fits more cycles: move the slider. Example numbers: 10 minutes for each cycle.",
        bn: "সেশনের দৈর্ঘ্য নির্দিষ্ট, তাই time box শেষ হলে সেশন থামে। লম্বা box-এ বেশি চক্র ধরে: স্লাইডার সরান। উদাহরণ সংখ্যা: প্রতি চক্রে 10 মিনিট।",
      },
      changed: [{ kind: "change", text: { en: "All cycles of the box done", bn: "box-এর সব চক্র শেষ" } }],
    },
    {
      title: { en: "Debrief the results", bn: "ফল নিয়ে debrief" },
      body: {
        en: "After the session, the tester and the interested stakeholders discuss the results in a debriefing. The notes show what was done and found.",
        bn: "সেশনের পরে টেস্টার ও আগ্রহী stakeholder-রা debriefing-এ ফল নিয়ে আলোচনা করেন। নোটে দেখা যায় কী করা হয়েছে আর কী পাওয়া গেছে।",
      },
      changed: [{ kind: "add", text: { en: "Debriefing with stakeholders", bn: "stakeholder-দের সঙ্গে debriefing" } }],
    },
  ],
  learn: [
    { text: { en: "What a test charter is", bn: "test charter কী" }, step: 0 },
    { text: { en: "Learn, design and run at the same time", bn: "একই সময়ে শেখা, design ও run" }, step: 2 },
    { text: { en: "Why a session sheet holds notes", bn: "session sheet-এ নোট কেন থাকে" }, step: 3 },
    { text: { en: "How one result steers the next test", bn: "একটা ফল কীভাবে পরের test ঠিক করে" }, step: 4 },
    { text: { en: "What the time box and debriefing do", bn: "time box ও debriefing কী করে" }, step: 6 },
  ],
  recap: {
    en: "In exploratory testing a charter and a time box frame the session, and each result steers the next test. Notes are shared in the debriefing. The cycle length is an example number.",
    bn: "exploratory testing-এ charter ও time box সেশনটাকে ঘিরে রাখে, আর প্রতিটা ফল পরের test ঠিক করে। নোট debriefing-এ শেয়ার হয়। চক্রের দৈর্ঘ্য একটা উদাহরণ সংখ্যা।",
  },
};

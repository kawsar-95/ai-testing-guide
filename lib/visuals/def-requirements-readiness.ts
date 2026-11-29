import type { VisualDef } from "./defs.ts";

/** The text of the requirements-readiness visual. The example story and its numbers are examples. */
export const DEF: VisualDef = {
  id: "requirements-readiness",
  title: { en: "Is the story ready for test?", bn: "story কি test-এর জন্য তৈরি?" },
  promise: {
    en: "Tick a nine-point checklist and see questions go back before any test is designed.",
    bn: "নয় পয়েন্টের checklist মেলান আর দেখুন test design-এর আগে প্রশ্নগুলো ফেরত যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Story goes in", bn: "গল্প ভেতরে ঢোকে" },
      body: {
        en: "Claude reads the full story, read-only in plan mode. Nothing in the ticket changes. Nine bars wait: one for each point of the ready-for-test checklist.",
        bn: "Claude পুরো story পড়ে, plan mode-এ শুধু পড়ার জন্য। ticket-এ কিছু বদলায় না। নয়টা বার অপেক্ষায়: ready-for-test checklist-এর প্রতিটা পয়েন্টের জন্য একটা।",
      },
      changed: [{ kind: "add", text: { en: "Nine checklist bars", bn: "নয়টা checklist বার" } }],
    },
    {
      title: { en: "Find vague words", bn: "অস্পষ্ট শব্দ খুঁজুন" },
      body: {
        en: "Every vague word needs a number or a definition. “Fast transfer”: how fast? Claude flags the word, so point 2 gets a red bar.",
        bn: "প্রতিটা অস্পষ্ট শব্দের একটা সংখ্যা বা সংজ্ঞা চাই। “Fast transfer”: কত দ্রুত? Claude শব্দটা চিহ্নিত করে, তাই পয়েন্ট 2 লাল হয়।",
      },
      changed: [{ kind: "add", text: { en: "Point 2: vague word", bn: "পয়েন্ট 2: অস্পষ্ট শব্দ" } }],
    },
    {
      title: { en: "A criterion per rule", bn: "প্রতি rule-এ একটা criterion" },
      body: {
        en: "Each business rule needs at least one acceptance criterion. In this example every rule has one, so point 3 turns green.",
        bn: "প্রতিটা business rule-এর অন্তত একটা acceptance criterion চাই। এই উদাহরণে প্রতিটার একটা আছে, তাই পয়েন্ট 3 সবুজ হয়।",
      },
      changed: [{ kind: "change", text: { en: "Point 3 turns green", bn: "পয়েন্ট 3 সবুজ" } }],
    },
    {
      title: { en: "Check negative cases", bn: "negative case দেখুন" },
      body: {
        en: "Criteria should cover positive and negative scenarios. This example story has only positive ones, so point 4 stays red: a gap.",
        bn: "Criteria-তে positive ও negative দুই ধরনের scenario থাকা উচিত। এই উদাহরণে শুধু positive আছে, তাই পয়েন্ট 4 লালই থাকে: একটা ফাঁক।",
      },
      changed: [{ kind: "add", text: { en: "Point 4: gap found", bn: "পয়েন্ট 4: ফাঁক পাওয়া গেল" } }],
    },
    {
      title: { en: "All nine judged", bn: "নয়টাই যাচাই" },
      body: {
        en: "The other points are judged too. In this example, 4 of 9 fail and 5 are met (example numbers). The gate says BLOCKED.",
        bn: "বাকি পয়েন্টগুলোও যাচাই হয়। এই উদাহরণে 9টার মধ্যে 4টা ব্যর্থ আর 5টা ঠিক (উদাহরণের সংখ্যা)। গেট বলে BLOCKED।",
      },
      changed: [{ kind: "add", text: { en: "Gate: BLOCKED", bn: "গেট: BLOCKED" } }, { kind: "change", text: { en: "5 met, 4 gaps (example)", bn: "5টা ঠিক, 4টা ফাঁক (উদাহরণ)" } }],
    },
    {
      title: { en: "Send numbered questions", bn: "নম্বর দেওয়া প্রশ্ন পাঠান" },
      body: {
        en: "Claude does not fill the gaps with guesses. It sends the open questions back to the product owner, numbered, with the quote each one is about.",
        bn: "Claude অনুমান দিয়ে ফাঁক ভরে না। সে খোলা প্রশ্নগুলো product owner-এর কাছে ফেরত পাঠায়, নম্বর দিয়ে, প্রতিটার quote-সহ।",
      },
      changed: [{ kind: "add", text: { en: "Numbered questions to the owner", bn: "owner-এর কাছে নম্বর দেওয়া প্রশ্ন" } }],
    },
    {
      title: { en: "Owner answers", bn: "owner উত্তর দেন" },
      body: {
        en: "People answer, not Claude. Move the slider: each answer closes one gap and turns a red bar green. Keep an unconfirmed assumption in the ticket as open.",
        bn: "উত্তর দেন মানুষ, Claude নয়। স্লাইডার সরান: প্রতিটা উত্তর একটা ফাঁক বন্ধ করে, একটা লাল বার সবুজ হয়। যাচাই না হওয়া assumption ticket-এ open রাখুন।",
      },
      changed: [{ kind: "change", text: { en: "Each answer closes a gap", bn: "প্রতিটা উত্তরে একটা ফাঁক বন্ধ" } }],
    },
    {
      title: { en: "Gate before design", bn: "design-এর আগে গেট" },
      body: {
        en: "The gate opens when all nine points are met; an assumption may stay listed as open. Slide to 4 answers and watch it open. Then run the analysis again.",
        bn: "নয়টা পয়েন্ট ঠিক হলে গেট খোলে; কোনো assumption open হিসেবে লেখা থাকতে পারে। স্লাইডার 4-এ নিন আর গেট খুলতে দেখুন। তারপর analysis আবার চালান।",
      },
      changed: [{ kind: "change", text: { en: "Gate opens at 9 / 9", bn: "9 / 9 হলে গেট খোলে" } }],
    },
  ],
  learn: [
    { text: { en: "What the nine checklist points check", bn: "নয়টা checklist পয়েন্ট কী যাচাই করে" }, step: 0 },
    { text: { en: "Why a vague word is a gap", bn: "অস্পষ্ট শব্দ কেন একটা ফাঁক" }, step: 1 },
    { text: { en: "Why negative cases are checked", bn: "negative case কেন যাচাই হয়" }, step: 3 },
    { text: { en: "Why questions go back, numbered", bn: "প্রশ্ন কেন নম্বর দিয়ে ফেরত যায়" }, step: 5 },
    { text: { en: "When the gate opens", bn: "গেট কখন খোলে" }, step: 7 },
  ],
  recap: {
    en: "A story is ready for test design only when the nine points are met. Until then the gate says BLOCKED and numbered questions go to the product owner. The failing points are example numbers.",
    bn: "নয়টা পয়েন্ট ঠিক হলে তবেই story test design-এর জন্য তৈরি। তার আগে গেট BLOCKED বলে আর নম্বর দেওয়া প্রশ্ন product owner-এর কাছে যায়। ব্যর্থ পয়েন্টগুলো উদাহরণের সংখ্যা।",
  },
};

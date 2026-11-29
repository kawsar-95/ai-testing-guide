import type { VisualDef } from "./defs.ts";

/** The text of the Google Docs visual. */
export const DEF: VisualDef = {
  id: "google-docs-ot",
  title: { en: "Two typists, one document", bn: "দুজন টাইপিস্ট, একটাই ডকুমেন্ট" },
  promise: {
    en: "Two edits made at once get shifted by operational transformation, so both people end with the same text.",
    bn: "একই সময়ে করা দুটো এডিট operational transformation দিয়ে সরানো হয়, তাই দুজনেরই শেষে একই টেক্সট থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One shared text", bn: "একটাই শেয়ার করা টেক্সট" },
      body: {
        en: "John and Luiz each hold their own copy of the text EASY AS 123. The server keeps a revision log, the ordered list of every change.",
        bn: "জন আর লুইজ প্রত্যেকে EASY AS 123 টেক্সটের নিজের কপি রাখে। সার্ভার একটা revision log রাখে, মানে প্রতিটা পরিবর্তনের ক্রমে সাজানো তালিকা।",
      },
      changed: [{ kind: "add", text: { en: "Two copies: EASY AS 123", bn: "দুটো কপি: EASY AS 123" } }],
    },
    {
      title: { en: "Both type at once", bn: "দুজনেই একসাথে টাইপ করে" },
      body: {
        en: "John deletes the characters at positions 9 to 11. At the same time Luiz types IT at the start. Each edit shows on its own screen at once.",
        bn: "জন 9 থেকে 11 নম্বর জায়গার অক্ষর মোছে। একই সময়ে লুইজ শুরুতে IT টাইপ করে। প্রতিটা এডিট নিজের স্ক্রিনে সাথে সাথে দেখা যায়।",
      },
      changed: [
        { kind: "add", text: { en: "John: delete 9–11", bn: "জন: মুছুন 9–11" } },
        { kind: "add", text: { en: "Luiz: insert IT at 1", bn: "লুইজ: IT যোগ, জায়গা 1" } },
      ],
    },
    {
      title: { en: "Edits reach the server", bn: "এডিট সার্ভারে পৌঁছায়" },
      body: {
        en: "The clients send one change at a time. Luiz's change reaches the server first, so it is saved in the revision log as number 1 (example numbers).",
        bn: "ক্লায়েন্ট একবারে একটা পরিবর্তন পাঠায়। লুইজের পরিবর্তন আগে সার্ভারে পৌঁছায়, তাই সেটা revision log-এ 1 নম্বর হিসেবে সেভ হয় (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Log entry 1: Luiz's insert", bn: "লগ এন্ট্রি 1: লুইজের যোগ" } }],
    },
    {
      title: { en: "The server sees a clash", bn: "সার্ভার সংঘাত দেখে" },
      body: {
        en: "John's delete was made on the old text. The log already holds Luiz's insert, so positions 9 to 11 now point at the wrong characters.",
        bn: "জনের মোছা হয়েছিল পুরোনো টেক্সটে। লগে আগেই লুইজের insert আছে, তাই 9 থেকে 11 নম্বর জায়গা এখন ভুল অক্ষর দেখায়।",
      },
      changed: [{ kind: "change", text: { en: "9–11 no longer fits", bn: "9–11 আর মেলে না" } }],
    },
    {
      title: { en: "Shift the position", bn: "জায়গা সরান" },
      body: {
        en: "With Transform edits on, the change is shifted by the length of IT: 2 places, so 9–11 becomes 11–13. That shift is the transformation. Turn it off to see what goes wrong.",
        bn: "Transform edits চালু থাকলে পরিবর্তনটা IT-এর দৈর্ঘ্য, মানে 2 ঘর, সরে যায়: 9–11 হয় 11–13। এই সরানোই transformation। বন্ধ করে দেখুন কী ভুল হয়।",
      },
      changed: [{ kind: "change", text: { en: "John's delete: 9–11 to 11–13", bn: "জনের মোছা: 9–11 থেকে 11–13" } }],
    },
    {
      title: { en: "Apply in one order", bn: "এক ক্রমে প্রয়োগ করুন" },
      body: {
        en: "The server saves John's change as number 2 and sends each change to the other editor. Every screen applies Luiz's insert, then John's delete.",
        bn: "সার্ভার জনের পরিবর্তন 2 নম্বর হিসেবে সেভ করে আর প্রতিটা পরিবর্তন অন্য এডিটরকে পাঠায়। প্রতিটা স্ক্রিন আগে লুইজের insert, তারপর জনের মোছা প্রয়োগ করে।",
      },
      changed: [{ kind: "add", text: { en: "Log entry 2: John's delete", bn: "লগ এন্ট্রি 2: জনের মোছা" } }],
    },
    {
      title: { en: "Compare the copies", bn: "কপিগুলো মেলান" },
      body: {
        en: "Transformed, both screens show the same text. Without the shift, Luiz's screen loses the wrong characters and the copies differ.",
        bn: "Transform করলে দুই স্ক্রিনে একই টেক্সট দেখা যায়। সরানো না হলে লুইজের স্ক্রিন ভুল অক্ষর হারায় আর কপি দুটো আলাদা হয়ে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Copies equal: yes or no", bn: "কপি এক: হ্যাঁ বা না" } }],
    },
    {
      title: { en: "Lock instead: wait", bn: "লক দিলে: অপেক্ষা" },
      body: {
        en: "With a lock only one person writes and every other copy is read-only. Each turn waits for a round trip of about 200 ms: with 2 users, 2 × 200 ms (example numbers).",
        bn: "লক থাকলে একজনই লেখে আর বাকি সব কপি read-only থাকে। প্রতিবার প্রায় 200 ms-এর যাওয়া-আসার অপেক্ষা: 2 জনে 2 × 200 ms (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Lock: wait 2 × 200 ms", bn: "লক: অপেক্ষা 2 × 200 ms" } }],
    },
  ],
  learn: [
    { text: { en: "Why two edits at once can clash", bn: "একসাথে দুটো এডিট কেন সংঘাত করে" }, step: 3 },
    { text: { en: "How a shift fixes a position", bn: "সরানো কীভাবে জায়গা ঠিক করে" }, step: 4 },
    { text: { en: "Why both copies must end the same", bn: "দুটো কপি কেন শেষে একই হতে হবে" }, step: 6 },
    { text: { en: "Why a lock makes people wait", bn: "লক কেন মানুষকে অপেক্ষা করায়" }, step: 7 },
  ],
  recap: {
    en: "Operational transformation shifts an edit so it still fits after other edits, and both screens end the same. A lock keeps the text right but makes people wait.",
    bn: "Operational transformation একটা এডিটকে এমনভাবে সরায় যাতে অন্য এডিটের পরেও সেটা মেলে, আর দুই স্ক্রিনই শেষে একই হয়। লক টেক্সট ঠিক রাখে কিন্তু মানুষকে অপেক্ষা করায়।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the normalization visual. The 40 copies are example numbers. */
export const DEF: VisualDef = {
  id: "normalization",
  title: { en: "Splitting a table into 1NF, 2NF, 3NF", bn: "একটা টেবিলকে 1NF, 2NF, 3NF-এ ভাগ করা" },
  promise: {
    en: "Watch a messy student table split into clean tables, then switch to a copy and see a write touch every row.",
    bn: "একটা এলোমেলো student টেবিল পরিষ্কার টেবিলে ভাগ হতে দেখুন, তারপর কপিতে বদলে দেখুন একটা write প্রতিটা রো ছোঁয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One messy table", bn: "একটা এলোমেলো টেবিল" },
      body: {
        en: "The source starts with a student table that has the fields Class1, Class2 and Class3. It also holds the advisor's room.",
        bn: "সোর্স শুরু করে একটা student টেবিল দিয়ে, যাতে Class1, Class2 ও Class3 ফিল্ড আছে। তাতে উপদেষ্টার ঘরও আছে।",
      },
      changed: [{ kind: "add", text: { en: "One table: Class1..3", bn: "একটা টেবিল: Class1..3" } }],
    },
    {
      title: { en: "1NF: one row each", bn: "1NF: প্রতি ক্লাসে এক রো" },
      body: {
        en: "First normal form removes the repeating group. The table now uses one row for each student and class.",
        bn: "প্রথম নরমাল ফর্ম রিপিটিং গ্রুপ সরিয়ে দেয়। টেবিল এখন প্রতিটা শিক্ষার্থী ও ক্লাসের জন্য একটা রো ব্যবহার করে।",
      },
      changed: [{ kind: "change", text: { en: "Class1..3 become rows", bn: "Class1..3 হয়ে গেল রো" } }],
    },
    {
      title: { en: "2NF: Students + Registration", bn: "2NF: Students ও Registration" },
      body: {
        en: "Second normal form splits the data into Students and Registration. A foreign key links them, so a record depends on its primary key.",
        bn: "দ্বিতীয় নরমাল ফর্ম ডেটাকে Students ও Registration-এ ভাগ করে। একটা ফরেন কী তাদের জোড়ে, তাই রেকর্ড প্রাইমারি কী-র উপর নির্ভর করে।",
      },
      changed: [{ kind: "add", text: { en: "Students and Registration", bn: "Students ও Registration টেবিল" } }, { kind: "add", text: { en: "Foreign key: student_id", bn: "ফরেন কী: student_id" } }],
    },
    {
      title: { en: "3NF: Faculty table", bn: "3NF: Faculty টেবিল" },
      body: {
        en: "The advisor's room depends on the advisor, not on the student. Third normal form moves it to a Faculty table.",
        bn: "উপদেষ্টার ঘর উপদেষ্টার উপর নির্ভর করে, শিক্ষার্থীর উপর নয়। তৃতীয় নরমাল ফর্ম সেটাকে Faculty টেবিলে সরায়।",
      },
      changed: [{ kind: "add", text: { en: "Faculty table, 3 tables", bn: "Faculty টেবিল, 3 টেবিল" } }, { kind: "change", text: { en: "Room moves to Faculty", bn: "ঘর চলে গেল Faculty-তে" } }],
    },
    {
      title: { en: "Read with joins", bn: "জয়েন দিয়ে পড়া" },
      body: {
        en: "To read a student's class and advisor room, a read joins three tables: 2 joins. Switch to Denormalized: the room is copied into Registration, so a read needs no join.",
        bn: "শিক্ষার্থীর ক্লাস ও উপদেষ্টার ঘর পড়তে রিড তিনটা টেবিল জয়েন করে: 2 জয়েন। Denormalized-এ বদলান: ঘর Registration-এ কপি করা, তাই রিডে জয়েন লাগে না।",
      },
      changed: [{ kind: "add", text: { en: "Normalized: 2 joins per read", bn: "Normalized: প্রতি রিডে 2 জয়েন" } }, { kind: "change", text: { en: "Denormalized: 0 joins", bn: "Denormalized: 0 জয়েন" } }],
    },
    {
      title: { en: "Update one room", bn: "একটা ঘর আপডেট" },
      body: {
        en: "An advisor changes room. Normalized: one row in Faculty. Denormalized: a write must update every copy, here 40 rows (example numbers).",
        bn: "একজন উপদেষ্টা ঘর বদলান। Normalized: Faculty-তে একটা রো। Denormalized: write-কে প্রতিটা কপি আপডেট করতে হয়, এখানে 40 রো (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Normalized: 1 row to write", bn: "Normalized: লেখার রো 1" } }, { kind: "change", text: { en: "Denormalized: 40 rows to write", bn: "Denormalized: লেখার রো 40" } }],
    },
    {
      title: { en: "Break it: copies disagree", bn: "ভাঙুন: কপি মেলে না" },
      body: {
        en: "Say the script fixes 39 rows and fails on the last one. Denormalized: two rooms for one advisor, and no error. Normalized: nothing to disagree.",
        bn: "ধরুন স্ক্রিপ্ট 39 রো ঠিক করে আর শেষটায় ব্যর্থ হয়। Denormalized: একজন উপদেষ্টার দুটো ঘর, কোনো এরর নেই। Normalized: মেলাতে কিছু নেই।",
      },
      changed: [{ kind: "add", text: { en: "Denormalized: 1 stale copy", bn: "Denormalized: 1 পুরোনো কপি" } }, { kind: "change", text: { en: "Normalized: 0 stale copies", bn: "Normalized: 0 পুরোনো কপি" } }],
    },
  ],
  learn: [
    { text: { en: "What 1NF, 2NF and 3NF split apart", bn: "1NF, 2NF ও 3NF কী কী আলাদা করে" }, step: 3 },
    { text: { en: "Why a normalized read needs joins", bn: "normalized রিডে কেন জয়েন লাগে" }, step: 4 },
    { text: { en: "Why a copy makes a write cost more", bn: "কপি থাকলে কেন write-এর খরচ বাড়ে" }, step: 5 },
    { text: { en: "How copies drift apart", bn: "কপিগুলো কীভাবে আলাদা হয়ে যায়" }, step: 6 },
  ],
  recap: {
    en: "Normalized: one write, two joins per read. Denormalized: no join, but a write must hit every copy, and a failed write leaves them disagreeing. The 40 copies are example numbers.",
    bn: "Normalized: একটা write, প্রতি রিডে দুটো জয়েন। Denormalized: জয়েন নেই, কিন্তু write-কে প্রতিটা কপি ছুঁতে হয়, আর ব্যর্থ write কপিগুলোকে অমিল রেখে যায়। 40 কপি নমুনা সংখ্যা।",
  },
};

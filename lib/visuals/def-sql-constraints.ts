import type { VisualDef } from "./defs.ts";

/** The text of the SQL constraints visual. The rows inserted are example rows. */
export const DEF: VisualDef = {
  id: "sql-constraints",
  title: { en: "Constraints refuse bad rows", bn: "কনস্ট্রেইন্ট খারাপ রো ফেরত দেয়" },
  promise: {
    en: "Insert rows and watch NOT NULL, UNIQUE, CHECK and FOREIGN KEY accept or reject them. Then pick what a delete does.",
    bn: "রো ঢোকান আর দেখুন NOT NULL, UNIQUE, CHECK ও FOREIGN KEY সেগুলো নেয় বা ফেরত দেয়। তারপর বেছে নিন মুছলে কী হবে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Two tables, four gates", bn: "দুটো টেবিল, চারটা গেট" },
      body: {
        en: "The page's example has two tables: students and enrollments. Each constraint is a rule. If a value would break one, the database raises an error. The row counts here are example numbers.",
        bn: "পেজের উদাহরণে দুটো টেবিল: students আর enrollments। প্রতিটা কনস্ট্রেইন্ট একটা নিয়ম। কোনো ভ্যালু ভাঙলে ডেটাবেস এরর দেয়। এখানকার রো-র সংখ্যা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Tables students, enrollments", bn: "টেবিল students, enrollments" } }, { kind: "add", text: { en: "Four gates, ready", bn: "চারটা গেট, প্রস্তুত" } }],
    },
    {
      title: { en: "A valid student", bn: "একটা ঠিক ছাত্র" },
      body: {
        en: "The row has an email and a name, and the email is new. NOT NULL and UNIQUE are both satisfied, so the database accepts the row (example numbers).",
        bn: "রো-তে ইমেইল ও নাম আছে, আর ইমেইলটা নতুন। NOT NULL ও UNIQUE দুটোই মেটে, তাই ডেটাবেস রো-টা নেয় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Row accepted", bn: "রো নেওয়া হলো" } }, { kind: "change", text: { en: "students: 1 row", bn: "students: 1 রো" } }],
    },
    {
      title: { en: "Null name: refused", bn: "নাল নাম: ফেরত" },
      body: {
        en: "This row has no name. The column is NOT NULL, so it must not hold the null value. The database rejects the whole row with an error.",
        bn: "এই রো-তে নাম নেই। কলামটা NOT NULL, তাই নাল ভ্যালু রাখা যাবে না। ডেটাবেস পুরো রো এরর দিয়ে ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "NOT NULL fails", bn: "NOT NULL ব্যর্থ" } }, { kind: "add", text: { en: "Rows rejected: 1", bn: "প্রত্যাখ্যাত রো: 1" } }],
    },
    {
      title: { en: "Duplicate email: refused", bn: "একই ইমেইল: ফেরত" },
      body: {
        en: "The email ada@example.com is already in the table. UNIQUE says the values of a column must be unique among all rows, so the second row is rejected.",
        bn: "ইমেইল ada@example.com টেবিলে আগেই আছে। UNIQUE বলে কলামের ভ্যালু সব রো-র মধ্যে ইউনিক হতে হবে, তাই দ্বিতীয় রো ফেরত যায়।",
      },
      changed: [{ kind: "add", text: { en: "UNIQUE fails", bn: "UNIQUE ব্যর্থ" } }, { kind: "change", text: { en: "students: still 1 row", bn: "students: এখনও 1 রো" } }],
    },
    {
      title: { en: "Score 150: refused", bn: "স্কোর 150: ফেরত" },
      body: {
        en: "Now an enrollment with a score of 150. The CHECK expression score BETWEEN 0 AND 100 is false for it, so the database rejects the row.",
        bn: "এবার স্কোর 150 দিয়ে একটা enrollment। CHECK এক্সপ্রেশন score BETWEEN 0 AND 100 এর জন্য মিথ্যা, তাই ডেটাবেস রো ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "CHECK fails", bn: "CHECK ব্যর্থ" } }, { kind: "add", text: { en: "Row goes to enrollments", bn: "রো যায় enrollments-এ" } }],
    },
    {
      title: { en: "Student 99: refused", bn: "ছাত্র 99: ফেরত" },
      body: {
        en: "This enrollment names student 99, who is not in students. A FOREIGN KEY value must match a row in another table, so this row is rejected. That is referential integrity.",
        bn: "এই enrollment ছাত্র 99-এর নাম দেয়, যে students-এ নেই। FOREIGN KEY ভ্যালু অন্য টেবিলের রো-র সঙ্গে মিলতে হয়, তাই রো ফেরত যায়। একে বলে রেফারেন্সিয়াল ইন্টেগ্রিটি।",
      },
      changed: [{ kind: "add", text: { en: "FOREIGN KEY fails", bn: "FOREIGN KEY ব্যর্থ" } }, { kind: "change", text: { en: "Rows rejected: 4", bn: "প্রত্যাখ্যাত রো: 4" } }],
    },
    {
      title: { en: "Enrollment for student 1", bn: "ছাত্র 1-এর enrollment" },
      body: {
        en: "Student 1 exists and the score 90 is between 0 and 100. Every rule is met, so the row is accepted. Now one enrollment points to student 1 (example numbers).",
        bn: "ছাত্র 1 আছে আর স্কোর 90, যা 0 থেকে 100-এর মধ্যে। সব নিয়ম মেটে, তাই রো নেওয়া হয়। এখন একটা enrollment ছাত্র 1-কে দেখায় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Row accepted", bn: "রো নেওয়া হলো" } }, { kind: "change", text: { en: "enrollments: 1 row", bn: "enrollments: 1 রো" } }],
    },
    {
      title: { en: "Delete a student", bn: "একটা ছাত্র মুছুন" },
      body: {
        en: "You choose what happens when someone deletes a referenced row. NO ACTION and RESTRICT block the delete. CASCADE also deletes the rows that point to it. Use the switch to try each rule.",
        bn: "রেফারেন্সড রো মুছলে কী হবে তা আপনি বেছে নেন। NO ACTION আর RESTRICT মোছা আটকায়। CASCADE তার দিকে নির্দেশ করা রো-ও মোছে। সুইচ দিয়ে প্রতিটা নিয়ম দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Delete rule: pick one", bn: "মোছার নিয়ম: একটা বাছুন" } }, { kind: "change", text: { en: "CASCADE: both rows gone", bn: "CASCADE: দুটো রো-ই গেল" } }],
    },
  ],
  learn: [
    { text: { en: "What NOT NULL refuses", bn: "NOT NULL কী ফেরত দেয়" }, step: 2 },
    { text: { en: "What UNIQUE refuses", bn: "UNIQUE কী ফেরত দেয়" }, step: 3 },
    { text: { en: "How CHECK and FOREIGN KEY reject a row", bn: "CHECK ও FOREIGN KEY কীভাবে রো ফেরত দেয়" }, step: 5 },
    { text: { en: "What each delete rule does", bn: "মোছার প্রতিটা নিয়ম কী করে" }, step: 7 },
  ],
  recap: {
    en: "The database itself refuses rows that break a constraint. On a delete, RESTRICT blocks it and CASCADE also deletes the rows that point to it. The row counts are example numbers.",
    bn: "যে রো কনস্ট্রেইন্ট ভাঙে, ডেটাবেস নিজেই তা ফেরত দেয়। মোছার সময় RESTRICT তা আটকায় আর CASCADE তার দিকে নির্দেশ করা রো-ও মোছে। রো-র সংখ্যা নমুনা।",
  },
};

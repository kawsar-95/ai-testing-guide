import type { VisualDef } from "./defs.ts";

/** The text of the Transactions visual. The balances (500, 200, 100) and the amount 100 are example numbers. */
export const DEF: VisualDef = {
  id: "transactions",
  title: { en: "All or nothing, with savepoints", bn: "হয় সব, নয় কিছুই নয়, সেভপয়েন্টসহ" },
  promise: {
    en: "Run a money transfer, undo part of it with a savepoint, then choose COMMIT or ROLLBACK and watch what the other session sees.",
    bn: "একটা টাকা সরানো চালান, সেভপয়েন্ট দিয়ে তার একটা অংশ আনডু করুন, তারপর COMMIT বা ROLLBACK বেছে দেখুন অন্য সেশন কী দেখে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "BEGIN opens it", bn: "BEGIN খোলে" },
      body: {
        en: "BEGIN starts the transaction. The balances are example numbers: 500, 200 and 100. You and the other session read the same values.",
        bn: "BEGIN ট্রানজেকশন শুরু করে। ব্যালেন্সগুলো নমুনা সংখ্যা: 500, 200 ও 100। আপনি আর অন্য সেশন একই মান পড়েন।",
      },
      changed: [{ kind: "add", text: { en: "Open transaction", bn: "খোলা ট্রানজেকশন" } }, { kind: "add", text: { en: "A second, other session", bn: "দ্বিতীয় সেশন" } }],
    },
    {
      title: { en: "Debit account 1", bn: "অ্যাকাউন্ট 1 থেকে কাটুন" },
      body: {
        en: "UPDATE takes 100 from account 1. You read 400 now. The other session still reads 500, because the transaction is open.",
        bn: "UPDATE অ্যাকাউন্ট 1 থেকে 100 কাটে। আপনি এখন 400 পড়েন। অন্য সেশন এখনও 500 পড়ে, কারণ ট্রানজেকশন খোলা।",
      },
      changed: [{ kind: "change", text: { en: "You: account 1 is 400", bn: "আপনি: অ্যাকাউন্ট 1 = 400" } }, { kind: "add", text: { en: "Others still read 500", bn: "অন্যরা এখনও 500 পড়ে" } }],
    },
    {
      title: { en: "SAVEPOINT marks a point", bn: "SAVEPOINT চিহ্ন দেয়" },
      body: {
        en: "SAVEPOINT before_credit is a mark inside the transaction. You can undo only the commands after it. The debit before it is kept.",
        bn: "SAVEPOINT before_credit ট্রানজেকশনের ভেতরের একটা চিহ্ন। এর পরের কমান্ডগুলোই শুধু আনডু করা যায়। আগের টাকা কাটা থেকে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Savepoint before_credit", bn: "সেভপয়েন্ট before_credit" } }],
    },
    {
      title: { en: "Credit the wrong account", bn: "ভুল অ্যাকাউন্টে জমা" },
      body: {
        en: "By mistake you credit 100 to account 2. You read 300 there. The other session still reads 200 and cannot see the mistake.",
        bn: "ভুল করে আপনি অ্যাকাউন্ট 2-এ 100 জমা দেন। আপনি সেখানে 300 পড়েন। অন্য সেশন এখনও 200 পড়ে, ভুলটা দেখতে পায় না।",
      },
      changed: [{ kind: "change", text: { en: "You: account 2 is 300", bn: "আপনি: অ্যাকাউন্ট 2 = 300" } }],
    },
    {
      title: { en: "ROLLBACK TO savepoint", bn: "সেভপয়েন্টে ROLLBACK TO" },
      body: {
        en: "ROLLBACK TO SAVEPOINT undoes only the credit. Account 2 is back to 200. The debit stays. The savepoint is still defined.",
        bn: "ROLLBACK TO SAVEPOINT শুধু জমাটা আনডু করে। অ্যাকাউন্ট 2 আবার 200। টাকা কাটা থেকে যায়। সেভপয়েন্ট এখনও সংজ্ঞায়িত থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Account 2 back to 200", bn: "অ্যাকাউন্ট 2 আবার 200" } }, { kind: "change", text: { en: "Savepoint still defined", bn: "সেভপয়েন্ট এখনও আছে" } }],
    },
    {
      title: { en: "Credit account 3", bn: "অ্যাকাউন্ট 3-এ জমা" },
      body: {
        en: "Now you credit 100 to account 3, the right one. You read 400, 200, 200: a total of 800. The other session still reads 500, 200, 100.",
        bn: "এবার সঠিক অ্যাকাউন্ট 3-এ 100 জমা দেন। আপনি পড়েন 400, 200, 200: মোট 800। অন্য সেশন এখনও 500, 200, 100 পড়ে।",
      },
      changed: [{ kind: "change", text: { en: "You: account 3 is 200", bn: "আপনি: অ্যাকাউন্ট 3 = 200" } }, { kind: "change", text: { en: "Your total is 800", bn: "আপনার মোট 800" } }],
    },
    {
      title: { en: "COMMIT or ROLLBACK", bn: "COMMIT বা ROLLBACK" },
      body: {
        en: "Use the switch. COMMIT makes all changes visible to others together. ROLLBACK cancels every update: all balances are as before. Example numbers.",
        bn: "সুইচ ব্যবহার করুন। COMMIT সব পরিবর্তন একসঙ্গে অন্যদের কাছে দৃশ্যমান করে। ROLLBACK সব আপডেট বাতিল করে: সব ব্যালেন্স আগের মতো। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "COMMIT: others read 400·200·200", bn: "COMMIT: অন্যরা পড়ে 400·200·200" } }, { kind: "change", text: { en: "ROLLBACK: all as before", bn: "ROLLBACK: সব আগের মতো" } }],
    },
  ],
  learn: [
    { text: { en: "A transaction is all or nothing", bn: "ট্রানজেকশন হয় সব, নয় কিছুই নয়" }, step: 0 },
    { text: { en: "Others see nothing until COMMIT", bn: "COMMIT পর্যন্ত অন্যরা কিছু দেখে না" }, step: 1 },
    { text: { en: "A savepoint undoes only the later part", bn: "সেভপয়েন্ট শুধু পরের অংশ আনডু করে" }, step: 4 },
    { text: { en: "COMMIT keeps the work, ROLLBACK drops it", bn: "COMMIT কাজ রাখে, ROLLBACK ফেলে দেয়" }, step: 6 },
  ],
  recap: {
    en: "An open transaction stays invisible to other sessions. A savepoint undoes only what came after it. COMMIT shows everything together, and ROLLBACK leaves every balance as it was. Balances are example numbers.",
    bn: "খোলা ট্রানজেকশন অন্য সেশনের কাছে অদৃশ্য থাকে। সেভপয়েন্ট শুধু তার পরের কাজ আনডু করে। COMMIT সব একসঙ্গে দেখায়, আর ROLLBACK সব ব্যালেন্স আগের মতো রাখে। ব্যালেন্সগুলো নমুনা সংখ্যা।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the Send Money visual. The balance (5000 Tk) and the fee (1 %) are example numbers. */
export const DEF: VisualDef = {
  id: "case-codebase-send-money",
  title: { en: "Send Money inside one transaction", bn: "একটা transaction-এর ভেতরে Send Money" },
  promise: {
    en: "Follow the Send Money steps, then move the amount and see all 3 ledger rows roll back when the balance is too low.",
    bn: "Send Money-এর ধাপগুলো অনুসরণ করুন, তারপর পরিমাণ বদলান আর দেখুন ব্যালেন্স কম হলে লেজারের 3টি row-ই রোলব্যাক হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Check input, load fee", bn: "ইনপুট দেখুন, ফি আনুন" },
      body: {
        en: "sendMoney.controller.js first checks the input: both accounts are text, and the amount is a number with at most 2 decimals. Then it loads the fee rule from Commission. Example numbers: fee 1%.",
        bn: "sendMoney.controller.js প্রথমে ইনপুট দেখে: দুটি account টেক্সট, আর পরিমাণ সর্বোচ্চ 2 দশমিকের সংখ্যা। তারপর Commission থেকে ফি-এর নিয়ম আনে। উদাহরণ সংখ্যা: ফি 1%।",
      },
      changed: [{ kind: "add", text: { en: "Amount checked, fee loaded", bn: "পরিমাণ দেখা, ফি আনা" } }],
    },
    {
      title: { en: "Check token, accounts", bn: "টোকেন ও account দেখুন" },
      body: {
        en: "It checks that the token belongs to the sender. It checks that both accounts are active Customers, that they are not the same account, and that the amount meets the minimum.",
        bn: "এটি দেখে টোকেন প্রেরকের কি না। এটি দেখে দুটি account-ই active Customer, তারা একই account নয়, আর পরিমাণ ন্যূনতম সীমা ছুঁয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Token and both accounts ok", bn: "টোকেন ও দুই account ঠিক" } }],
    },
    {
      title: { en: "Open transaction, lock", bn: "transaction খুলে লক করুন" },
      body: {
        en: "It opens a database transaction and reads the sender balance with FOR UPDATE. This lock makes parallel requests from one sender wait for each other.",
        bn: "এটি একটি database transaction খোলে ও FOR UPDATE দিয়ে প্রেরকের ব্যালেন্স পড়ে। এই লক একই প্রেরকের সমান্তরাল অনুরোধকে একে অপরের জন্য অপেক্ষা করায়।",
      },
      changed: [{ kind: "add", text: { en: "Sender locked: FOR UPDATE", bn: "প্রেরক লক: FOR UPDATE" } }],
    },
    {
      title: { en: "Limits inside the lock", bn: "লকের ভেতরে সীমা" },
      body: {
        en: "It checks the daily and monthly limits inside the lock. No other request from this sender can change the numbers between the check and the write.",
        bn: "এটি লকের ভেতরে দৈনিক ও মাসিক সীমা দেখে। দেখা আর লেখার মাঝে এই প্রেরকের অন্য কোনো অনুরোধ সংখ্যা বদলাতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Daily, monthly limits ok", bn: "দৈনিক, মাসিক সীমা ঠিক" } }],
    },
    {
      title: { en: "Does balance cover it?", bn: "ব্যালেন্সে কুলাবে?" },
      body: {
        en: "It checks that the balance covers the amount plus the fee. Use the slider. Example numbers: balance 5000 Tk, fee 1%. Above the balance, the check fails.",
        bn: "এটি দেখে ব্যালেন্স পরিমাণ আর ফি মিলিয়ে কুলায় কি না। স্লাইডার টানুন। উদাহরণ সংখ্যা: ব্যালেন্স 5000 Tk, ফি 1%। ব্যালেন্সের বেশি হলে পরীক্ষা ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "Balance vs amount + fee", bn: "ব্যালেন্স বনাম পরিমাণ + ফি" } }, { kind: "change", text: { en: "Too low: the check fails", bn: "কম হলে পরীক্ষা ব্যর্থ" } }],
    },
    {
      title: { en: "Write 3 ledger rows", bn: "লেজারে 3টি row লিখুন" },
      body: {
        en: "If the balance covers it, it writes 3 ledger rows: the sender debit, the receiver credit, and the fee credit to SYSTEM. If the check failed, no row is written.",
        bn: "ব্যালেন্সে কুলালে এটি 3টি লেজার row লেখে: প্রেরকের debit, গ্রহীতার credit, আর SYSTEM-এ ফি-এর credit। পরীক্ষা ব্যর্থ হলে কোনো row লেখা হয় না।",
      },
      changed: [{ kind: "add", text: { en: "3 rows, or none if it failed", bn: "3টি row, ব্যর্থ হলে একটিও না" } }],
    },
    {
      title: { en: "Commit or roll back", bn: "commit বা রোলব্যাক" },
      body: {
        en: "It commits. If any step fails, it rolls back all 3 rows. The saved result is all or nothing: 3 rows, or 0. The lock is released either way.",
        bn: "এটি commit করে। কোনো ধাপ ব্যর্থ হলে 3টি row-ই রোলব্যাক হয়। সংরক্ষিত ফল হয় সব, নয় কিছুই না: 3টি row, বা 0। লক দুই ক্ষেত্রেই খুলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Commit: 3 rows saved", bn: "commit: 3টি row সংরক্ষিত" } }, { kind: "change", text: { en: "Failed: rollback, 0 rows", bn: "ব্যর্থ: রোলব্যাক, 0 row" } }],
    },
  ],
  learn: [
    { text: { en: "The 9 steps of Send Money", bn: "Send Money-এর 9টি ধাপ" }, step: 5 },
    { text: { en: "What FOR UPDATE locks and why", bn: "FOR UPDATE কী লক করে ও কেন" }, step: 2 },
    { text: { en: "Why limits and balance are checked inside the lock", bn: "লকের ভেতরে কেন সীমা ও ব্যালেন্স দেখা হয়" }, step: 4 },
    { text: { en: "Why a failed send saves 0 rows", bn: "ব্যর্থ send কেন 0 row রাখে" }, step: 6 },
  ],
  recap: {
    en: "Send Money runs inside one database transaction with the sender locked. The result is 3 ledger rows, or nothing. The balance and the fee here are example numbers.",
    bn: "Send Money একটি database transaction-এর ভেতরে চলে, প্রেরক লক থাকে। ফল হয় লেজারের 3টি row, নয় কিছুই না। এখানকার ব্যালেন্স ও ফি উদাহরণ সংখ্যা।",
  },
};

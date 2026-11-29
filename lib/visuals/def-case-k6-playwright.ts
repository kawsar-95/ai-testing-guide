import type { VisualDef } from "./defs.ts";

/** The text of the k6 visual. The sends per run (9) are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "case-k6-playwright",
  title: { en: "A k6 ramp against a daily limit", bn: "দৈনিক সীমার বিরুদ্ধে একটা k6 র‍্যাম্প" },
  promise: {
    en: "Ramp virtual users to 10, then run again on the same day and see skipped sends fail the run.",
    bn: "ভার্চুয়াল ব্যবহারকারী 10 পর্যন্ত বাড়ান, তারপর একই দিনে আবার চালান আর দেখুন স্কিপ হওয়া send রানটাকে ব্যর্থ করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Plan from the limits", bn: "সীমা থেকে পরিকল্পনা" },
      body: {
        en: "Before the load starts, setup plans every send from the business limits. A customer may send 10 times per UTC day. Here 10 are left and 9 are planned (example numbers).",
        bn: "লোড শুরুর আগে setup ব্যবসার সীমা থেকে প্রতিটা send পরিকল্পনা করে। একজন গ্রাহক প্রতি UTC দিনে 10 বার পাঠাতে পারেন। এখানে 10টা বাকি, 9টা পরিকল্পিত (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "Daily limit: 10 sends", bn: "দৈনিক সীমা: 10 send" } },
        { kind: "add", text: { en: "Planned: 9 (example)", bn: "পরিকল্পিত: 9 (উদাহরণ)" } },
      ],
    },
    {
      title: { en: "Ramp to 3 VUs", bn: "3 VU পর্যন্ত বাড়ান" },
      body: {
        en: "The stages ramp the virtual users (VUs) from 0 to 3 in the first 30 s. Each user waits THINK_TIME between two sends. The sent today counter starts to climb.",
        bn: "stages প্রথম 30 s-এ ভার্চুয়াল ব্যবহারকারী (VU) 0 থেকে 3 করে। প্রতিটা ব্যবহারকারী দুই send-এর মাঝে THINK_TIME অপেক্ষা করে। আজ পাঠানোর কাউন্টার বাড়তে শুরু করে।",
      },
      changed: [
        { kind: "add", text: { en: "VUs 0 → 3 in 30 s", bn: "VU 0 → 3, 30 s-এ" } },
        { kind: "change", text: { en: "Sent today: 2 / 10", bn: "আজ পাঠানো: 2 / 10" } },
      ],
    },
    {
      title: { en: "Ramp to 10 VUs", bn: "10 VU পর্যন্ত বাড়ান" },
      body: {
        en: "In the next 20 s, 7 more users join, so 10 VUs in all. All users keep sending, and the counter moves toward the daily limit (example numbers).",
        bn: "পরের 20 s-এ আরও 7 জন ব্যবহারকারী যোগ দেয়, মোট 10 VU। সবাই পাঠাতে থাকে, আর কাউন্টার দৈনিক সীমার দিকে এগোয় (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "VUs 3 → 10 in 20 s", bn: "VU 3 → 10, 20 s-এ" } },
        { kind: "change", text: { en: "Sent today: 7 / 10", bn: "আজ পাঠানো: 7 / 10" } },
      ],
    },
    {
      title: { en: "Ramp down to 0", bn: "0-তে নামান" },
      body: {
        en: "In the last 10 s all users leave and the run ends at 60 s. Run 1 used most of the daily limit: 9 of 10 sends (example numbers).",
        bn: "শেষ 10 s-এ সব ব্যবহারকারী চলে যায় আর রান 60 s-এ শেষ হয়। রান 1 দৈনিক সীমার বেশিরভাগ ব্যবহার করেছে: 10-এর মধ্যে 9 send (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "VUs 10 → 0 in 10 s", bn: "VU 10 → 0, 10 s-এ" } },
        { kind: "change", text: { en: "Sent today: 9 / 10", bn: "আজ পাঠানো: 9 / 10" } },
      ],
    },
    {
      title: { en: "Thresholds checked", bn: "থ্রেশহোল্ড যাচাই" },
      body: {
        en: "Thresholds are the pass criteria: checks rate==1, http_req_failed rate==0, send duration max<60000 ms, and send_skipped count==0. In run 1 all four hold.",
        bn: "থ্রেশহোল্ড হলো পাস করার শর্ত: checks rate==1, http_req_failed rate==0, send duration max<60000 ms, আর send_skipped count==0। রান 1-এ চারটাই ঠিক থাকে।",
      },
      changed: [{ kind: "add", text: { en: "4 thresholds checked", bn: "4টা থ্রেশহোল্ড যাচাই" } }],
    },
    {
      title: { en: "Run passes", bn: "রান পাস করে" },
      body: {
        en: "No send failed, none took 60 s or more, and none was skipped. The run finishes with a passed status.",
        bn: "কোনো send ব্যর্থ হয়নি, কোনোটা 60 s বা বেশি নেয়নি, আর কোনোটা স্কিপ হয়নি। রান পাস অবস্থায় শেষ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Verdict: passed", bn: "ফলাফল: পাস" } }],
    },
    {
      title: { en: "Second run, same day", bn: "একই দিনে দ্বিতীয় রান" },
      body: {
        en: "The limit counts per UTC day. Run 2 finds 9 of 10 sends used, so 1 is left for 9 planned sends (example numbers).",
        bn: "সীমাটা প্রতি UTC দিনের হিসাবে। রান 2 দেখে 10-এর মধ্যে 9 send ব্যবহার হয়ে গেছে, তাই 9টা পরিকল্পিত send-এর জন্য 1টা বাকি (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "change", text: { en: "Sent today starts at 9 / 10", bn: "আজ পাঠানো শুরু 9 / 10" } },
        { kind: "add", text: { en: "Left 1, planned 9", bn: "বাকি 1, পরিকল্পিত 9" } },
      ],
    },
    {
      title: { en: "Skipped sends fail it", bn: "স্কিপ send রান ব্যর্থ করে" },
      body: {
        en: "With no slot left, an iteration sends nothing and adds 1 to send_skipped. Here 8 are skipped (example numbers). The count==0 threshold fails, so k6 exits with a non-zero code.",
        bn: "slot না থাকলে iteration কিছু পাঠায় না, send_skipped-এ 1 যোগ করে। এখানে 8টা স্কিপ (উদাহরণ সংখ্যা)। count==0 থ্রেশহোল্ড ব্যর্থ হয়, তাই k6 শূন্য নয় এমন কোডে বের হয়।",
      },
      changed: [
        { kind: "add", text: { en: "send_skipped: 8", bn: "স্কিপ send_skipped: 8" } },
        { kind: "change", text: { en: "Verdict: failed", bn: "ফলাফল: ব্যর্থ" } },
      ],
    },
  ],
  learn: [
    { text: { en: "How the stages ramp the VUs", bn: "stages কীভাবে VU বাড়ায়" }, step: 2 },
    { text: { en: "Why setup plans sends from the limits", bn: "setup কেন সীমা থেকে send পরিকল্পনা করে" }, step: 0 },
    { text: { en: "Which thresholds decide pass or fail", bn: "কোন থ্রেশহোল্ড পাস বা ব্যর্থ ঠিক করে" }, step: 4 },
    { text: { en: "Why a second run the same day fails", bn: "একই দিনে দ্বিতীয় রান কেন ব্যর্থ হয়" }, step: 7 },
  ],
  recap: {
    en: "Run 1 uses most of the daily limit and passes. Run 2 on the same UTC day finds no slots, send_skipped goes above 0, and the run fails. The sends per run are example numbers.",
    bn: "রান 1 দৈনিক সীমার বেশিরভাগ ব্যবহার করে আর পাস করে। একই UTC দিনে রান 2 কোনো slot পায় না, send_skipped 0-এর বেশি হয়, আর রান ব্যর্থ হয়। প্রতি রানের send সংখ্যা উদাহরণ।",
  },
};

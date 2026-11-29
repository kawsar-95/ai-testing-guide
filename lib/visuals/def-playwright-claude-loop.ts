import type { VisualDef } from "./defs.ts";

/** The text of the Playwright loop visual. The numbers (10 tests, one broken locator, one product bug) are example numbers. */
export const DEF: VisualDef = {
  id: "playwright-claude-loop",
  title: { en: "Explore, plan, generate, run, heal", bn: "খোঁজা, প্ল্যান, তৈরি, চালানো, সারানো" },
  promise: {
    en: "Go round the five-step loop and see a broken locator healed.",
    bn: "পাঁচ ধাপের লুপ ঘুরে দেখুন একটা ভাঙা লোকেটর কীভাবে সারে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Explore with MCP", bn: "MCP দিয়ে খোঁজা" },
      body: {
        en: "With Playwright MCP, Claude opens the staging app as a test user. It works from accessibility snapshots, not screenshots, and describes a flow and its locators.",
        bn: "Playwright MCP দিয়ে Claude টেস্ট ব্যবহারকারী হিসেবে staging অ্যাপ খোলে। সে স্ক্রিনশট নয়, অ্যাক্সেসিবিলিটি স্ন্যাপশট দেখে কাজ করে, আর একটা ফ্লো ও তার লোকেটর বর্ণনা করে।",
      },
      changed: [{ kind: "add", text: { en: "Accessibility snapshot, no screenshot", bn: "স্ক্রিনশট নয়, স্ন্যাপশট" } }],
    },
    {
      title: { en: "Planner writes plan", bn: "প্ল্যানার প্ল্যান লেখে" },
      body: {
        en: "The planner gets a clear request and a seed test. It explores the app and writes a Markdown test plan in specs/. Read the plan and correct it before you go on.",
        bn: "প্ল্যানার একটা পরিষ্কার অনুরোধ আর একটা seed test পায়। সে অ্যাপ খুঁজে specs/-এ একটা Markdown টেস্ট প্ল্যান লেখে। এগোনোর আগে প্ল্যানটা পড়ে ঠিক করুন।",
      },
      changed: [{ kind: "add", text: { en: "Markdown plan in specs/", bn: "specs/-এ Markdown প্ল্যান" } }],
    },
    {
      title: { en: "Generator writes tests", bn: "জেনারেটর টেস্ট লেখে" },
      body: {
        en: "The generator turns the reviewed plan into Playwright tests under tests/. Example numbers: 10 tests. Generated tests may include initial errors, and the healer can fix them.",
        bn: "জেনারেটর পড়ে দেখা প্ল্যানকে tests/-এর নিচে Playwright টেস্টে বদলায়। উদাহরণ সংখ্যা: 10টি টেস্ট। তৈরি টেস্টে শুরুতে ভুল থাকতে পারে, হিলার তা ঠিক করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "10 tests under tests/ (example)", bn: "tests/-এ 10টি টেস্ট (উদাহরণ)" } }],
    },
    {
      title: { en: "Run the tests", bn: "টেস্ট চালান" },
      body: {
        en: "Run the tests the way your project does. Example numbers: one locator broke, so one test fails. With the switch on, a real product bug fails a second test.",
        bn: "আপনার প্রজেক্ট যেভাবে চালায় সেভাবে টেস্ট চালান। উদাহরণ সংখ্যা: একটা লোকেটর ভেঙেছে, তাই একটা টেস্ট ব্যর্থ। সুইচ চালু থাকলে আসল প্রোডাক্ট বাগে আরেকটা ব্যর্থ হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Failing test: broken locator", bn: "ব্যর্থ টেস্ট: ভাঙা লোকেটর" } },
        { kind: "change", text: { en: "Failures = locator breaks + bugs", bn: "ব্যর্থ = লোকেটর + বাগ" } },
      ],
    },
    {
      title: { en: "Healer takes the failures", bn: "হিলার ব্যর্থ টেস্ট নেয়" },
      body: {
        en: "Give the healer the name of each failing test. It replays the steps, inspects the UI and patches the locator. If it believes the product is broken, it skips the test.",
        bn: "প্রতিটা ব্যর্থ টেস্টের নাম হিলারকে দিন। সে ধাপগুলো আবার চালায়, UI দেখে লোকেটর ঠিক করে। প্রোডাক্ট ভাঙা মনে করলে সে টেস্টটা স্কিপ করে।",
      },
      changed: [
        { kind: "add", text: { en: "Locator patched", bn: "লোকেটর ঠিক করা হলো" } },
        { kind: "change", text: { en: "Product bug: test skipped", bn: "প্রোডাক্ট বাগ: টেস্ট স্কিপ" } },
      ],
    },
    {
      title: { en: "Review the diff", bn: "diff পড়ে দেখুন" },
      body: {
        en: "A patched locator can hide a changed requirement. A skipped test can mean a real product bug. Review every diff from the healer before you merge it.",
        bn: "ঠিক করা লোকেটর বদলে যাওয়া চাহিদা লুকিয়ে ফেলতে পারে। স্কিপ করা টেস্ট আসল প্রোডাক্ট বাগ হতে পারে। merge করার আগে হিলারের প্রতিটা diff পড়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "You review every healer diff", bn: "আপনি প্রতিটা diff পড়েন" } }],
    },
    {
      title: { en: "Rerun, file the bug", bn: "আবার চালান, বাগ লিখুন" },
      body: {
        en: "The healed test now passes. With no product bug the run is green, 10 of 10. With a bug, 9 pass and one is skipped: find out if the product is broken, and file a bug.",
        bn: "সারানো টেস্টটা এখন পাস করে। প্রোডাক্ট বাগ না থাকলে রান সবুজ, 10টার মধ্যে 10টা। বাগ থাকলে 9টা পাস, একটা স্কিপ: প্রোডাক্ট ভাঙা কি না খুঁজে দেখুন, আর বাগ ফাইল করুন।",
      },
      changed: [
        { kind: "change", text: { en: "Healed test: green", bn: "সারানো টেস্ট: সবুজ" } },
        { kind: "add", text: { en: "Skipped test: file a bug", bn: "স্কিপ করা টেস্ট: বাগ ফাইল" } },
      ],
    },
  ],
  learn: [
    { text: { en: "The loop: explore, plan, generate, run, heal", bn: "লুপ: খোঁজা, প্ল্যান, তৈরি, চালানো, সারানো" }, step: 4 },
    { text: { en: "What the planner and the generator write", bn: "প্ল্যানার আর জেনারেটর কী লেখে" }, step: 2 },
    { text: { en: "The healer fixes locators and skips real bugs", bn: "হিলার লোকেটর ঠিক করে, আসল বাগ স্কিপ করে" }, step: 4 },
    { text: { en: "Why you review every diff and file bugs", bn: "কেন প্রতিটা diff পড়বেন আর বাগ ফাইল করবেন" }, step: 6 },
  ],
  recap: {
    en: "A broken locator gets healed and the run goes green. A real product bug gets skipped, so you must look at it and file it. The test counts are example numbers.",
    bn: "ভাঙা লোকেটর সেরে যায় আর রান সবুজ হয়। আসল প্রোডাক্ট বাগ স্কিপ হয়, তাই আপনাকে তা দেখে ফাইল করতে হবে। টেস্টের সংখ্যাগুলো উদাহরণ।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the Playwright isolation visual. */
export const DEF: VisualDef = {
  id: "playwright-with-claude",
  title: { en: "Each test gets its own browser context", bn: "প্রতিটা test পায় নিজের browser context" },
  promise: {
    en: "Run two tests and see their storage stay apart, then break the isolation.",
    bn: "দুটো test চালিয়ে দেখুন তাদের storage আলাদা থাকে, তারপর isolation ভেঙে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One shared browser", bn: "একটাই shared browser" },
      body: {
        en: "Playwright launches one browser. All tests share it, which saves resources. The browser itself holds no test state.",
        bn: "Playwright একটা browser চালু করে। সব test সেটা ভাগ করে নেয়, তাতে resource বাঁচে। browser নিজে test-এর কোনো state রাখে না।",
      },
      changed: [{ kind: "add", text: { en: "Browser launches: 1", bn: "browser চালু: 1 বার" } }],
    },
    {
      title: { en: "A context per test", bn: "প্রতি test-এ একটা context" },
      body: {
        en: "Playwright creates a browser context for each test. A context is like an incognito profile. Contexts are fast to create. Example numbers: two tests.",
        bn: "Playwright প্রতিটা test-এর জন্য একটা browser context বানায়। context অনেকটা incognito profile-এর মতো। বানাতে দেরি হয় না। নমুনা সংখ্যা: দুটো test।",
      },
      changed: [{ kind: "add", text: { en: "Two contexts, one per test", bn: "দুটো context, প্রতি test-এ একটা" } }],
    },
    {
      title: { en: "Each context gets a page", bn: "প্রতি context-এ একটা page" },
      body: {
        en: "Each context comes with a default page. The page fixture of the test is this page. A page belongs to one context.",
        bn: "প্রতিটা context-এর সঙ্গে একটা default page আসে। test-এর page fixture হলো এই page। একটা page একটাই context-এর।",
      },
      changed: [{ kind: "add", text: { en: "A page in each context", bn: "প্রতি context-এ একটা page" } }],
    },
    {
      title: { en: "Test A logs in", bn: "Test A login করে" },
      body: {
        en: "Test A signs in. The session cookie goes into the context of test A. Example numbers: one cookie. Try the switch to share the context.",
        bn: "Test A sign in করে। session cookie যায় test A-র context-এ। নমুনা সংখ্যা: একটা cookie। সুইচ দিয়ে context ভাগ করে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Test A holds a cookie", bn: "Test A-র কাছে একটা cookie" } }, { kind: "change", text: { en: "Shared: B sees it too", bn: "ভাগ করলে B-ও দেখে" } }],
    },
    {
      title: { en: "Test B starts clean", bn: "Test B পরিষ্কার শুরু করে" },
      body: {
        en: "Test B has its own cookies and storage, so it sees none of A. It starts logged out and passes. Shared, the leak makes B fail.",
        bn: "Test B-র নিজের cookie ও storage আছে, তাই A-র কিছুই দেখে না। সে logged out শুরু করে ও pass করে। ভাগ করলে leak-এ B ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "B sees 0 cookies, passes", bn: "B 0 cookie দেখে, pass" } }, { kind: "change", text: { en: "Shared: B fails", bn: "ভাগ করলে B ব্যর্থ" } }],
    },
    {
      title: { en: "A fixture builds a page", bn: "Fixture বানায় page object" },
      body: {
        en: "A custom fixture from test.extend() makes a loginPage for a test. Fixtures are isolated between tests, so each test builds its own.",
        bn: "test.extend() দিয়ে বানানো custom fixture test-এর জন্য loginPage তৈরি করে। fixture এক test থেকে আরেক test-এ আলাদা, তাই প্রতিটা test নিজেরটা বানায়।",
      },
      changed: [{ kind: "add", text: { en: "loginPage fixture per test", bn: "প্রতি test-এ loginPage fixture" } }],
    },
    {
      title: { en: "Admin and user, one test", bn: "Admin ও user, এক test-এ" },
      body: {
        en: "One test can create several contexts, for example an admin and a user in a chat flow. Each context stays isolated from the other.",
        bn: "একটা test-এ একাধিক context বানানো যায়, যেমন chat flow-তে একজন admin আর একজন user। প্রতিটা context অন্যটা থেকে আলাদা থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Two contexts in one test", bn: "এক test-এ দুটো context" } }],
    },
  ],
  recap: {
    en: "Playwright shares one browser but gives each test its own context, so cookies and storage do not leak. The numbers of tests and cookies are examples.",
    bn: "Playwright একটা browser ভাগ করে, কিন্তু প্রতি test-কে দেয় নিজের context, তাই cookie ও storage ফাঁস হয় না। test ও cookie-র সংখ্যা নমুনা।",
  },
  learn: [
    { text: { en: "Browser, context, page: three layers", bn: "browser, context, page: তিনটা স্তর" }, step: 2 },
    { text: { en: "Each test gets its own context", bn: "প্রতিটা test পায় নিজের context" }, step: 1 },
    { text: { en: "Isolation stops cascading failures", bn: "isolation ব্যর্থতার ধাপে ধাপে ছড়ানো আটকায়" }, step: 4 },
    { text: { en: "Fixtures and several contexts in one test", bn: "fixture, আর এক test-এ একাধিক context" }, step: 6 },
  ],
};

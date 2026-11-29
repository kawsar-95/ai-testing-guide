import type { VisualDef } from "./defs.ts";

/** The text of the Playwright actionability visual. The seconds of the slider are example numbers. */
export const DEF: VisualDef = {
  id: "playwright-ui-actionability",
  title: { en: "Playwright waits, then clicks", bn: "Playwright অপেক্ষা করে, তারপর ক্লিক করে" },
  promise: {
    en: "Watch a click wait for a button to become ready, and an assertion retry up to 5 seconds.",
    bn: "দেখুন একটা ক্লিক বাটন তৈরি হওয়া পর্যন্ত অপেক্ষা করে, আর একটা assertion ৫ সেকেন্ড পর্যন্ত আবার চেষ্টা করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A locator finds elements", bn: "locator element খোঁজে" },
      body: {
        en: "A locator is a way to find elements on the page. Here getByRole('button', { name: 'Save' }) finds two buttons. Use the slider to set when the page is ready (example seconds).",
        bn: "Locator হলো পেজে element খোঁজার উপায়। এখানে getByRole('button', { name: 'Save' }) দুটো বাটন পায়। স্লাইডারে ঠিক করুন পেজ কখন তৈরি হবে (উদাহরণ সেকেন্ড)।",
      },
      changed: [{ kind: "add", text: { en: "Locator matches 2 elements", bn: "locator ২টা element পায়" } }],
    },
    {
      title: { en: "Strict locator: error", bn: "কড়া locator: error" },
      body: {
        en: "Locators are strict. A click on a locator that matches more than one element throws an error. No actionability check even starts.",
        bn: "Locator কড়া (strict)। একাধিক element-এ মেলা locator-এ click করলে error আসে। কোনো actionability চেক শুরুই হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Click throws: 2 matches", bn: "click error দেয়: ২টা মিল" } }],
    },
    {
      title: { en: "Narrow to one", bn: "একটায় নামান" },
      body: {
        en: "Narrow the locator, for example with locator.filter(). Now it resolves to exactly one element. The actionability checks begin: one element, visible, stable, not covered, enabled, not inert.",
        bn: "Locator সরু করুন, যেমন locator.filter() দিয়ে। এখন সে ঠিক একটা element পায়। actionability চেক শুরু হয়: একটা element, দৃশ্যমান, স্থির, ঢাকা নয়, enabled, inert নয়।",
      },
      changed: [{ kind: "change", text: { en: "Matches: 1", bn: "মিল: ১" } }, { kind: "add", text: { en: "Six checks on the button", bn: "বাটনে ছয়টা চেক" } }],
    },
    {
      title: { en: "Wait: still moving", bn: "অপেক্ষা: এখনো নড়ছে" },
      body: {
        en: "The click waits while the button is animating. Stable means not animating. The clock runs, and the checks that fail are tried again. These seconds are example numbers.",
        bn: "বাটন animation করলে click অপেক্ষা করে। স্থির মানে animation চলছে না। ঘড়ি চলে, আর যে চেক পাস করেনি সেটা আবার দেখা হয়। এই সেকেন্ডগুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Clock starts", bn: "ঘড়ি চলতে শুরু করে" } }, { kind: "change", text: { en: "Stable check waits", bn: "stable চেক অপেক্ষা করে" } }],
    },
    {
      title: { en: "Wait: covered", bn: "অপেক্ষা: ঢাকা আছে" },
      body: {
        en: "Another element covers the button, so the click still waits. A covered button fails the not covered check. The click does not fire until the cover is gone.",
        bn: "অন্য একটা element বাটন ঢেকে রেখেছে, তাই click এখনো অপেক্ষা করে। ঢাকা বাটন ‘ঢাকা নয়’ চেকে পাস করে না। ঢাকনা সরার আগে click হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Overlay covers the button", bn: "overlay বাটন ঢেকেছে" } }],
    },
    {
      title: { en: "Ready: click fires", bn: "তৈরি: click হয়" },
      body: {
        en: "When all six checks pass, the click fires. The page gives no number for how long a click waits, but if the checks do not pass in time, the click fails with a TimeoutError.",
        bn: "ছয়টা চেক পাস করলে click হয়। একটা click কতক্ষণ অপেক্ষা করে, পেজে তার সংখ্যা নেই; তবে সময়ের মধ্যে চেক পাস না করলে click একটা TimeoutError দিয়ে fail করে।",
      },
      changed: [{ kind: "change", text: { en: "Checks passed: 6 / 6", bn: "পাস করা চেক: 6 / 6" } }, { kind: "add", text: { en: "Click fires", bn: "click হয়" } }],
    },
    {
      title: { en: "expect retries", bn: "expect আবার চেষ্টা করে" },
      body: {
        en: "Now await expect(message).toBeVisible(). A web-first assertion retries until it passes or its timeout is reached. The default is 5 seconds. Move the slider to see it.",
        bn: "এবার await expect(message).toBeVisible()। web-first assertion পাস না করা বা সময় শেষ না হওয়া পর্যন্ত আবার চেষ্টা করে। ডিফল্ট ৫ সেকেন্ড। স্লাইডার সরিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Assertion clock, 5 s limit", bn: "assertion ঘড়ি, 5 s সীমা" } }],
    },
    {
      title: { en: "Pass, or time out", bn: "পাস, বা সময় শেষ" },
      body: {
        en: "If the page is ready within 5 seconds, the assertion passes. If it is ready later, the assertion fails after 5 seconds. The ready time here is an example.",
        bn: "পেজ ৫ সেকেন্ডের মধ্যে তৈরি হলে assertion পাস করে। পরে তৈরি হলে ৫ সেকেন্ড পরে assertion fail করে। এখানের তৈরি হওয়ার সময় একটা উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "Ready ≤ 5 s: pass", bn: "তৈরি ≤ 5 s: পাস" } }, { kind: "change", text: { en: "Ready > 5 s: fail", bn: "তৈরি > 5 s: fail" } }],
    },
  ],
  learn: [
    { text: { en: "Why a locator must match one element", bn: "কেন locator-এ একটাই element মিলতে হবে" }, step: 1 },
    { text: { en: "Which six checks a click waits for", bn: "click কোন ছয়টা চেকের জন্য অপেক্ষা করে" }, step: 2 },
    { text: { en: "What fires the click", bn: "কখন click হয়" }, step: 5 },
    { text: { en: "How an assertion retries for 5 seconds", bn: "assertion কীভাবে ৫ সেকেন্ড আবার চেষ্টা করে" }, step: 6 },
  ],
  recap: {
    en: "A click waits for one element that is visible, stable, not covered, enabled, and not inert. An assertion retries for 5 seconds by default. The ready times are examples.",
    bn: "একটা click অপেক্ষা করে এমন একটা element-এর জন্য যা দৃশ্যমান, স্থির, ঢাকা নয়, enabled আর inert নয়। assertion ডিফল্টে ৫ সেকেন্ড আবার চেষ্টা করে। তৈরি হওয়ার সময়গুলো উদাহরণ।",
  },
};

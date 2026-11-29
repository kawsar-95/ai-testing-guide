import type { VisualDef } from "./defs.ts";

/** The text of the Playwright retries visual. */
export const DEF: VisualDef = {
  id: "playwright-framework",
  title: { en: "Retries sort tests into three groups", bn: "রিট্রাই টেস্টকে তিন দলে ভাগ করে" },
  promise: {
    en: "Run a failing test with 0 to 3 retries and see passed, flaky and failed.",
    bn: "একটা ব্যর্থ টেস্ট 0 থেকে 3 রিট্রাইয়ে চালান আর দেখুন passed, flaky ও failed।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The first run", bn: "প্রথম রান" },
      body: {
        en: "The test runs once. By default a failing test is not retried, so this run decides the result. Use the slider to allow 0 to 3 retries. Example test.",
        bn: "টেস্ট একবার চলে। ডিফল্টে ব্যর্থ টেস্ট আবার চলে না, তাই এই রানই ফল ঠিক করে। স্লাইডারে 0 থেকে 3 রিট্রাই দিন। এটা একটা নমুনা টেস্ট।",
      },
      changed: [{ kind: "add", text: { en: "Run 1 of the test", bn: "টেস্টের Run 1" } }, { kind: "add", text: { en: "Retries slider, 0 to 3", bn: "রিট্রাই স্লাইডার, 0 থেকে 3" } }],
    },
    {
      title: { en: "It fails: new worker", bn: "ব্যর্থ: নতুন ওয়ার্কার" },
      body: {
        en: "The run fails. Playwright discards the whole worker process and its browser, and starts a new one. With 0 retries the test is failed right here.",
        bn: "রানটা ব্যর্থ হয়। Playwright পুরো ওয়ার্কার প্রসেস আর ব্রাউজার ফেলে দিয়ে নতুন একটা শুরু করে। 0 রিট্রাইয়ে টেস্ট এখানেই failed।",
      },
      changed: [{ kind: "change", text: { en: "Run 1: failed", bn: "Run 1: ব্যর্থ" } }, { kind: "add", text: { en: "A new worker starts", bn: "নতুন ওয়ার্কার শুরু" } }],
    },
    {
      title: { en: "Retry 1 records a trace", bn: "Retry 1 ট্রেস রাখে" },
      body: {
        en: "With retries on, the test runs again. The setting trace: 'on-first-retry' records the first retry only. With 0 retries there is no retry, so no trace.",
        bn: "রিট্রাই চালু থাকলে টেস্ট আবার চলে। trace: 'on-first-retry' সেটিং শুধু প্রথম রিট্রাই রেকর্ড করে। 0 রিট্রাইয়ে রিট্রাই নেই, তাই ট্রেসও নেই।",
      },
      changed: [{ kind: "add", text: { en: "Retry 1 runs", bn: "Retry 1 চলে" } }, { kind: "add", text: { en: "Trace recorded", bn: "ট্রেস রেকর্ড হলো" } }],
    },
    {
      title: { en: "Pass or run out", bn: "পাস করে, নয়তো শেষ" },
      body: {
        en: "The test runs until it passes or the retries run out. Example numbers: it fails runs 1 and 2, then passes run 3. So 2 retries is enough; 0 or 1 is not.",
        bn: "টেস্ট পাস না করা পর্যন্ত, বা রিট্রাই শেষ না হওয়া পর্যন্ত চলে। নমুনা সংখ্যা: Run 1 ও 2 ব্যর্থ, Run 3 পাস। তাই 2 রিট্রাই যথেষ্ট; 0 বা 1 নয়।",
      },
      changed: [{ kind: "change", text: { en: "Result: flaky or failed", bn: "ফল: flaky বা failed" } }],
    },
    {
      title: { en: "Three groups", bn: "তিনটা দল" },
      body: {
        en: "Passed: passed on the first run. Flaky: failed on the first run, passed on a retry. Failed: failed on the first run and on all retries.",
        bn: "Passed: প্রথম রানেই পাস। Flaky: প্রথম রানে ব্যর্থ, রিট্রাইয়ে পাস। Failed: প্রথম রানে এবং সব রিট্রাইয়ে ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "Groups: passed, flaky, failed", bn: "তিন দল: passed, flaky, failed" } }, { kind: "change", text: { en: "Slider flips failed to flaky", bn: "স্লাইডারে failed হয় flaky" } }],
    },
    {
      title: { en: "Open the trace", bn: "ট্রেস খুলুন" },
      body: {
        en: "The tester opens the trace with npx playwright show-trace. It shows the actions, the error, the browser console and each network request.",
        bn: "টেস্টার npx playwright show-trace দিয়ে ট্রেস খোলেন। তাতে অ্যাকশন, এরর, ব্রাউজার কনসোল আর প্রতিটা নেটওয়ার্ক অনুরোধ থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Tester opens the trace", bn: "টেস্টার ট্রেস খোলেন" } }],
    },
    {
      title: { en: "Triage: find the cause", bn: "ট্রায়াজ: কারণ খুঁজুন" },
      body: {
        en: "Flaky means timing, data or shared state: find the cause, do not just add retries. A failed test: the trace tells an application defect from an automation defect.",
        bn: "Flaky মানে টাইমিং, ডেটা বা শেয়ার্ড স্টেট: কারণ খুঁজুন, শুধু রিট্রাই বাড়াবেন না। Failed হলে ট্রেস বলে এটা application defect নাকি automation defect।",
      },
      changed: [{ kind: "add", text: { en: "Verdict: find the cause", bn: "সিদ্ধান্ত: কারণ খুঁজুন" } }],
    },
  ],
  recap: {
    en: "Retries sort a test into passed, flaky or failed. A flaky test looks fixed but is not: the same failing test is failed with few retries and flaky with enough. The run numbers are examples.",
    bn: "রিট্রাই একটা টেস্টকে passed, flaky বা failed দলে ফেলে। Flaky টেস্ট ঠিক হয়নি, শুধু ঠিক দেখায়: একই টেস্ট কম রিট্রাইয়ে failed, যথেষ্ট রিট্রাইয়ে flaky। রানের সংখ্যাগুলো নমুনা।",
  },
  learn: [
    { text: { en: "What happens when a test fails", bn: "টেস্ট ব্যর্থ হলে কী হয়" }, step: 1 },
    { text: { en: "When a trace is recorded", bn: "ট্রেস কখন রেকর্ড হয়" }, step: 2 },
    { text: { en: "Passed, flaky and failed", bn: "passed, flaky ও failed" }, step: 4 },
    { text: { en: "Why a flaky test needs a cause", bn: "flaky টেস্টের কারণ কেন খুঁজতে হয়" }, step: 6 },
  ],
};

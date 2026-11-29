import type { VisualDef } from "./defs.ts";

/** The text of the AI evals visual. The 46 of 50 and the 90% gate are the page's example; the reruns and the weak grader use example numbers. */
export const DEF: VisualDef = {
  id: "ai-evals",
  title: { en: "Run an eval and gate the build", bn: "একটা eval চালান আর বিল্ডে gate বসান" },
  promise: {
    en: "Run cases through a grader and see a pass rate pass or fail the gate.",
    bn: "কেসগুলো একটা grader-এর ভেতর দিয়ে চালান আর দেখুন একটা pass rate কীভাবে gate পার হয় বা আটকে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Collect the cases", bn: "কেসগুলো জোগাড় করুন" },
      body: {
        en: "An eval starts with a fixed set of real cases: inputs, and what a good output looks like. Here the case file holds 50 cases.",
        bn: "একটা eval শুরু হয় আসল কেসের একটা নির্দিষ্ট সেট দিয়ে: ইনপুট, আর একটা ভালো আউটপুট দেখতে কেমন। এখানে কেস ফাইলে 50টা কেস আছে।",
      },
      changed: [{ kind: "add", text: { en: "Case file: 50 cases", bn: "কেস ফাইল: 50টা কেস" } }],
    },
    {
      title: { en: "Run the AI feature", bn: "AI ফিচার চালান" },
      body: {
        en: "The AI feature runs on each input in the case file. Each case now has an output, but nobody has judged it yet.",
        bn: "কেস ফাইলের প্রতিটা ইনপুটে AI ফিচার চলে। এখন প্রতিটা কেসের একটা আউটপুট আছে, কিন্তু এখনও কেউ তা যাচাই করেনি।",
      },
      changed: [{ kind: "add", text: { en: "50 outputs, not yet judged", bn: "50টা আউটপুট, এখনও যাচাই হয়নি" } }],
    },
    {
      title: { en: "The grader marks each", bn: "grader প্রতিটা চিহ্নিত করে" },
      body: {
        en: "A grader marks each output as a pass or a fail. It can be code, an LLM as a judge, or a human. Code is fastest, a human is slowest.",
        bn: "একটা grader প্রতিটা আউটপুটকে pass বা fail দেয়। সেটা হতে পারে কোড, জাজ হিসেবে LLM, বা একজন মানুষ। কোড সবচেয়ে দ্রুত, মানুষ সবচেয়ে ধীর।",
      },
      changed: [{ kind: "add", text: { en: "Grader: code, LLM or human", bn: "grader: কোড, LLM বা মানুষ" } }, { kind: "change", text: { en: "Cells turn pass or fail", bn: "ঘরগুলো pass বা fail হয়" } }],
    },
    {
      title: { en: "Count the passes", bn: "pass গুনুন" },
      body: {
        en: "Count the passes: 46 of 50 cases pass. The pass rate is passes divided by cases, so 46 / 50 = 92%. This is the page's example.",
        bn: "pass গুনুন: 50টা কেসের 46টা pass করে। pass rate হলো pass ভাগ কেস, তাই 46 / 50 = 92%। এটা পেজের উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Pass rate: 46 / 50 = 92%", bn: "পাস রেট: 46 / 50 = 92%" } }],
    },
    {
      title: { en: "The gate compares", bn: "gate তুলনা করে" },
      body: {
        en: "The gate compares the pass rate with a threshold. Move the slider: the same 92% passes a gate of 90% and fails a gate of 93%.",
        bn: "gate pass rate-কে একটা সীমার সাথে তুলনা করে। স্লাইডার সরান: একই 92% গেট 90%-এ পার হয় আর গেট 93%-এ আটকে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Threshold line on the scale", bn: "স্কেলে সীমার রেখা" } }, { kind: "add", text: { en: "Slider: gate threshold", bn: "স্লাইডার: gate-এর সীমা" } }],
    },
    {
      title: { en: "Ship or stop", bn: "পাঠান বা থামুন" },
      body: {
        en: "The gate turns the score into a pass or a fail for the build. At or above the threshold you ship; below it you stop. Agree on the number before the first run.",
        bn: "gate স্কোরকে বিল্ডের pass বা fail-এ রূপ দেয়। সীমার সমান বা বেশি হলে ship, কম হলে থামুন। প্রথম রানের আগেই সংখ্যাটা ঠিক করুন।",
      },
      changed: [{ kind: "change", text: { en: "Gate says ship or stop", bn: "gate বলে ship বা থামুন" } }],
    },
    {
      title: { en: "Rerun: output varies", bn: "আবার চালান: আউটপুট বদলায়" },
      body: {
        en: "Output varies, so the same cases rerun give another pass rate. Example numbers: 92%, 88% and 96%. The --repeat option runs each test more than once.",
        bn: "আউটপুট বদলায়, তাই একই কেস আবার চালালে অন্য pass rate আসে। উদাহরণ সংখ্যা: 92%, 88% আর 96%। --repeat অপশন প্রতিটা টেস্ট একাধিকবার চালায়।",
      },
      changed: [{ kind: "add", text: { en: "Three reruns (example numbers)", bn: "তিনটা রিরান (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "A weak grader", bn: "একটা দুর্বল grader" },
      body: {
        en: "An LLM judge nobody checked can pass bad outputs. Example numbers: it passes 3 bad ones, so 49 / 50 = 98% looks great. Test the judge on known cases first.",
        bn: "যে LLM জাজ কেউ যাচাই করেনি, সে খারাপ আউটপুটও pass দিতে পারে। উদাহরণ সংখ্যা: সে 3টা খারাপ আউটপুট pass দেয়, তাই 49 / 50 = 98% ভালো দেখায়। আগে জানা কেসে জাজকে টেস্ট করুন।",
      },
      changed: [{ kind: "change", text: { en: "Grader: unchecked LLM judge", bn: "grader: যাচাই না করা LLM জাজ" } }, { kind: "change", text: { en: "3 bad outputs pass: 98%", bn: "3টা খারাপ আউটপুট pass: 98%" } }],
    },
  ],
  learn: [
    { text: { en: "The parts of an eval: cases, grader, pass rate", bn: "eval-এর অংশ: কেস, grader, pass rate" }, step: 2 },
    { text: { en: "How a pass rate is counted", bn: "pass rate কীভাবে গোনা হয়" }, step: 3 },
    { text: { en: "How a gate turns a pass rate into ship or stop", bn: "gate কীভাবে pass rate-কে ship বা থামায়" }, step: 5 },
    { text: { en: "Why one run is not enough", bn: "কেন একবার রান যথেষ্ট নয়" }, step: 6 },
    { text: { en: "Why you must check the grader", bn: "কেন grader যাচাই করতে হয়" }, step: 7 },
  ],
  recap: {
    en: "An eval is cases, a grader and a pass rate. The gate compares the rate with a threshold, so 46 of 50 can pass one gate and fail another. Rerun the cases, and check the grader.",
    bn: "একটা eval হলো কেস, একটা grader আর একটা pass rate। gate রেটকে একটা সীমার সাথে মেলায়, তাই 50-এর 46 এক gate পার হয় আর আরেকটায় আটকে যায়। কেসগুলো আবার চালান, আর grader যাচাই করুন।",
  },
};

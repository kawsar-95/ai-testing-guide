import type { VisualDef } from "./defs.ts";

/** The text of the prompt-four-parts visual. The pass rates are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "prompt-four-parts",
  title: { en: "Build a prompt part by part", bn: "একটা prompt অংশে অংশে বানান" },
  promise: {
    en: "Add role, task, format and examples one at a time and see the answer tighten.",
    bn: "ভূমিকা, কাজ, ফরম্যাট আর উদাহরণ একটা একটা করে যোগ করুন আর দেখুন উত্তর আরও স্পষ্ট হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Task only", bn: "শুধু কাজ" },
      body: {
        en: "The prompt holds only the task. The model predicts the most likely answer to a vague context, so the answer is loose. The pass rates here are example numbers.",
        bn: "prompt-এ শুধু কাজটা আছে। অস্পষ্ট context-এর জন্য model সবচেয়ে সম্ভাব্য উত্তর অনুমান করে, তাই উত্তর ঢিলেঢালা। এখানকার পাস রেট নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Part 2: the task", bn: "অংশ 2: কাজ" } }],
    },
    {
      title: { en: "Add a role", bn: "ভূমিকা যোগ করুন" },
      body: {
        en: "Part 1 says who the model is and what situation it is in. More context means a narrower likely continuation, so the answer sounds like a support agent.",
        bn: "অংশ 1 বলে model কে আর কোন পরিস্থিতিতে আছে। context বাড়লে সম্ভাব্য লেখা সংকীর্ণ হয়, তাই উত্তরটা সাপোর্ট এজেন্টের মতো শোনায়।",
      },
      changed: [{ kind: "add", text: { en: "Part 1: role or context", bn: "অংশ 1: ভূমিকা বা context" } }, { kind: "change", text: { en: "Pass rate 40% → 55%", bn: "পাস রেট 40% → 55%" } }],
    },
    {
      title: { en: "Add a format", bn: "ফরম্যাট যোগ করুন" },
      body: {
        en: "Part 3 says how the output must look. Ask for JSON and JSON becomes the most likely next text. The answer now has the keys you asked for. Example numbers.",
        bn: "অংশ 3 বলে আউটপুট কেমন হবে। JSON চাইলে পরের লেখা হিসেবে JSON-ই সবচেয়ে সম্ভাব্য হয়। উত্তরে এখন চাওয়া key-গুলো আছে। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Part 3: the format", bn: "অংশ 3: ফরম্যাট" } }, { kind: "change", text: { en: "Format match: yes", bn: "ফরম্যাট মিল: হ্যাঁ" } }],
    },
    {
      title: { en: "Add an example", bn: "একটা উদাহরণ দিন" },
      body: {
        en: "Part 4 shows the exact pattern instead of describing it. A few-shot example often pushes harder than words. All four parts are present now. Example numbers.",
        bn: "অংশ 4 নিয়ম বর্ণনা না করে ঠিক প্যাটার্নটা দেখায়। few-shot উদাহরণ প্রায়ই কথার চেয়ে জোরে ঠেলে। এবার চারটা অংশই আছে। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Part 4: one example", bn: "অংশ 4: একটা উদাহরণ" } }, { kind: "change", text: { en: "Pass rate 75% → 92%", bn: "পাস রেট 75% → 92%" } }],
    },
    {
      title: { en: "A bad example", bn: "একটা ভুল উদাহরণ" },
      body: {
        en: "Now the example disagrees with the instruction: it offers a refund, the task says not to. The model often follows the example, not the instruction, and copies the wrong pattern.",
        bn: "এবার উদাহরণটা নির্দেশনার সাথে মেলে না: সে রিফান্ড দেয়, অথচ কাজে বলা আছে দেবে না। model প্রায়ই নির্দেশনার বদলে উদাহরণ অনুসরণ করে, আর ভুল প্যাটার্ন কপি করে।",
      },
      changed: [{ kind: "change", text: { en: "Example now disagrees", bn: "উদাহরণ এখন মেলে না" } }, { kind: "change", text: { en: "Pass rate 92% → 55%", bn: "পাস রেট 92% → 55%" } }],
    },
    {
      title: { en: "Reasoning first", bn: "আগে যুক্তি" },
      body: {
        en: "With a good example back, chain-of-thought asks the model to write its reasoning before the answer. A tester checks the reasoning, then checks the answer.",
        bn: "ভালো উদাহরণ ফিরিয়ে আনার পর chain-of-thought model-কে উত্তরের আগে যুক্তি লিখতে বলে। টেস্টার আগে যুক্তি যাচাই করে, তারপর উত্তর যাচাই করে।",
      },
      changed: [{ kind: "add", text: { en: "Chain-of-thought: reasoning", bn: "chain-of-thought: যুক্তি" } }, { kind: "change", text: { en: "Good example restored", bn: "ভালো উদাহরণ ফিরল" } }],
    },
    {
      title: { en: "Test each language", bn: "প্রতিটা ভাষা টেস্ট" },
      body: {
        en: "Test every language you ship in, on its own. A fluent answer can still be wrong. Switch the language below. A 10 point drop for Bangla is an example number.",
        bn: "যে ভাষায় product চালু করবেন, প্রতিটা ভাষা আলাদা করে টেস্ট করুন। সাবলীল উত্তরও ভুল হতে পারে। নিচে ভাষা বদলান। বাংলায় 10 পয়েন্ট কমা একটা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "A pass rate per language", bn: "প্রতি ভাষার পাস রেট" } }],
    },
  ],
  recap: {
    en: "Each part narrows the likely answer, a bad example is copied, and every language needs its own eval set. The pass rates are example numbers, not measured.",
    bn: "প্রতিটা অংশ সম্ভাব্য উত্তরকে সংকীর্ণ করে, ভুল উদাহরণ কপি হয়, আর প্রতিটা ভাষার নিজস্ব eval set লাগে। পাস রেটগুলো নমুনা সংখ্যা, মাপা নয়।",
  },
  learn: [
    { text: { en: "The four parts of a prompt", bn: "prompt-এর চারটা অংশ" }, step: 3 },
    { text: { en: "Why a format makes output predictable", bn: "ফরম্যাট কেন আউটপুট অনুমানযোগ্য করে" }, step: 2 },
    { text: { en: "Why a bad example is copied", bn: "ভুল উদাহরণ কেন কপি হয়" }, step: 4 },
    { text: { en: "Why to test each language", bn: "কেন প্রতিটা ভাষা টেস্ট করবেন" }, step: 6 },
  ],
};

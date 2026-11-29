import type { VisualDef } from "./defs.ts";

/** The text of the Promptfoo first-run visual. The reworded answer, "model-b" and the matrix cells are example numbers. */
export const DEF: VisualDef = {
  id: "promptfoo-first-eval-run",
  title: { en: "One Promptfoo run, step by step", bn: "একটা Promptfoo run, ধাপে ধাপে" },
  promise: {
    en: "Follow one test case through render, call, assert and record, and see the result table fill.",
    bn: "একটা test case-কে render, call, assert আর record-এর ভেতর দিয়ে অনুসরণ করুন, আর ফলাফলের টেবিল ভরতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write the config", bn: "কনফিগ লিখুন" },
      body: {
        en: "A config has three parts: prompts are the templates, providers are the models to run, and tests are the cases, each with its vars and its assertions.",
        bn: "কনফিগের তিনটা অংশ: prompts হলো template, providers হলো যে model-এ চালাবেন, আর tests হলো কেস, প্রতিটায় vars আর assertion আছে।",
      },
      changed: [{ kind: "add", text: { en: "prompts, providers, tests", bn: "prompts, providers, tests অংশ" } }],
    },
    {
      title: { en: "Render the prompt", bn: "প্রম্পট রেন্ডার করুন" },
      body: {
        en: "Step 1 of the run: Promptfoo fills the {{policy}} and {{question}} placeholders with the case's vars. The prompt is ready to send.",
        bn: "run-এর ১ম ধাপ: Promptfoo কেসের vars দিয়ে {{policy}} আর {{question}} জায়গাগুলো ভরে। প্রম্পট পাঠানোর জন্য তৈরি।",
      },
      changed: [{ kind: "add", text: { en: "{{policy}}, {{question}} filled", bn: "{{policy}}, {{question}} ভরা" } }],
    },
    {
      title: { en: "Call the provider", bn: "provider-কে ডাকুন" },
      body: {
        en: "Promptfoo calls the provider once for each prompt and provider. One prompt, one provider, one test: one model call. The answer is “30 days”.",
        bn: "Promptfoo প্রতিটা prompt আর provider-এর জন্য একবার provider-কে ডাকে। একটা prompt, একটা provider, একটা test: একটা মডেল কল। উত্তর “30 days”।",
      },
      changed: [{ kind: "add", text: { en: "Answer “30 days”, 1 call", bn: "উত্তর “30 days”, ১টা কল" } }],
    },
    {
      title: { en: "Assert and record", bn: "যাচাই আর রেকর্ড" },
      body: {
        en: "The assertion contains “30” runs on the output: pass. Promptfoo records the result, the output and the timing. Both check types pass on this answer.",
        bn: "contains “30” assertion উত্তরের ওপর চলে: পাস। Promptfoo ফলাফল, উত্তর আর সময় রেকর্ড করে। এই উত্তরে দুই ধরনের চেকই পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Result cell: pass", bn: "ফলাফলের ঘর: পাস" } }, { kind: "add", text: { en: "Table: 1 of 1 passed", bn: "টেবিল: ১টার ১টা পাস" } }],
    },
    {
      title: { en: "A reworded answer", bn: "ঘুরিয়ে লেখা উত্তর" },
      body: {
        en: "Example: the model now says “about a month”. That is a right answer, but the rule check for “30” fails. Rule checks are fast, free and exact, and brittle.",
        bn: "উদাহরণ: model এবার বলে “about a month”। উত্তরটা ঠিক, কিন্তু “30”-এর রুল চেক ব্যর্থ। রুল চেক দ্রুত, বিনামূল্যে, হুবহু, আর ভঙ্গুর।",
      },
      changed: [{ kind: "change", text: { en: "Answer reworded (example)", bn: "উত্তর ঘুরিয়ে লেখা (উদাহরণ)" } }, { kind: "change", text: { en: "Rule check: red cell", bn: "রুল চেক: লাল ঘর" } }],
    },
    {
      title: { en: "Model-graded check", bn: "মডেল-গ্রেডেড চেক" },
      body: {
        en: "Use the switch: llm-rubric asks a judge model to grade the answer. It accepts the rewording, but it costs an extra model call, and the verdict can drift.",
        bn: "সুইচ চালান: llm-rubric একটা judge model দিয়ে উত্তরের নম্বর দেওয়ায়। সে ঘুরিয়ে লেখা মেনে নেয়, কিন্তু একটা বাড়তি মডেল কল লাগে, আর রায় বদলাতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Judge call: +1 per check", bn: "জাজ কল: প্রতি চেকে +1" } }],
    },
    {
      title: { en: "The result matrix", bn: "ফলাফলের ম্যাট্রিক্স" },
      body: {
        en: "Add a second provider and three cases (example numbers). Calls = prompts × providers × cases. The table is a matrix of pass or fail for each case and provider.",
        bn: "দ্বিতীয় provider আর তিনটা কেস যোগ করুন (উদাহরণ সংখ্যা)। কল = prompts × providers × cases। টেবিলটা প্রতি কেস আর provider-এর পাস বা ফেলের ম্যাট্রিক্স।",
      },
      changed: [{ kind: "add", text: { en: "Provider model-b, 3 cases", bn: "provider model-b, ৩টা কেস" } }, { kind: "change", text: { en: "Calls: 6, or 12 with judge", bn: "কল: ৬, জাজসহ ১২" } }],
    },
    {
      title: { en: "Tighten the assertion", bn: "assertion শক্ত করুন" },
      body: {
        en: "Change the check to “30 day”. The prompt does not change, so the model sees nothing new. What you send and what you check are kept apart.",
        bn: "চেকটা “30 day” করুন। prompt বদলায় না, তাই model নতুন কিছু দেখে না। যা পাঠান আর যা যাচাই করেন, দুটো আলাদা।",
      },
      changed: [{ kind: "change", text: { en: "Check value: “30 day”", bn: "চেকের মান: “30 day”" } }, { kind: "change", text: { en: "Prompt: unchanged", bn: "prompt: অপরিবর্তিত" } }],
    },
  ],
  learn: [
    { text: { en: "The four parts of a run", bn: "একটা run-এর চারটা অংশ" }, step: 3 },
    { text: { en: "Calls = prompts × providers × cases", bn: "কল = prompts × providers × cases" }, step: 6 },
    { text: { en: "Why a rule check is brittle", bn: "রুল চেক কেন ভঙ্গুর" }, step: 4 },
    { text: { en: "What a model-graded check costs", bn: "মডেল-গ্রেডেড চেকের খরচ কী" }, step: 5 },
    { text: { en: "Changing an assertion keeps the prompt", bn: "assertion বদলালে prompt বদলায় না" }, step: 7 },
  ],
  recap: {
    en: "Each case is rendered, called, asserted and recorded. A rule check is fast and free but breaks on rewording. A model check handles it for one extra call. Table cells are example numbers.",
    bn: "প্রতিটা কেস render, call, assert আর record হয়। রুল চেক দ্রুত ও বিনামূল্যে, কিন্তু ঘুরিয়ে লিখলে ভাঙে। মডেল চেক একটা বাড়তি কলে তা সামলায়। টেবিলের ঘরগুলো উদাহরণ সংখ্যা।",
  },
};

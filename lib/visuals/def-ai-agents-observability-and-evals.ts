import type { VisualDef } from "./defs.ts";

/** The text of the observability-and-evals visual. */
export const DEF: VisualDef = {
  id: "ai-agents-observability-and-evals",
  title: { en: "Trace the slow step, grade the wrong one", bn: "ধীর ধাপ ট্রেস করুন, ভুল গ্রেড ধরুন" },
  promise: {
    en: "Find the slow tool in a trace, then see why one lucky try differs from pass@5 and pass^5.",
    bn: "ট্রেসে ধীর tool খুঁজুন, তারপর দেখুন একটা ভাগ্যের চেষ্টা কেন pass@5 আর pass^5 থেকে আলাদা।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Turn on tracing", bn: "ট্রেসিং চালু করুন" },
      body: {
        en: "A team runs a support agent that answers order questions. Users say some answers are slow and some are wrong. First, the team turns on tracing. A trace is one end-to-end operation.",
        bn: "একটা টিম order নিয়ে প্রশ্নের উত্তর দেওয়া support agent চালায়। ব্যবহারকারীরা বলে কিছু উত্তর ধীর, কিছু ভুল। টিম প্রথমে tracing চালু করে। trace হলো শুরু থেকে শেষ একটা পুরো কাজ।",
      },
      changed: [{ kind: "add", text: { en: "Tracing on, trace panel empty", bn: "tracing চালু, ট্রেস প্যানেল খালি" } }],
    },
    {
      title: { en: "A slow trace", bn: "একটা ধীর ট্রেস" },
      body: {
        en: "One slow trace shows the agent call took 9.8 s. Each bar is a span: one step with a start and an end. Spans nest inside the agent span. The names follow OpenTelemetry. Example numbers from the page.",
        bn: "একটা ধীর trace দেখায় agent call-এ 9.8 s লেগেছে। প্রতিটা বার একটা span: শুরু আর শেষওয়ালা একটা ধাপ। span-গুলো agent span-এর ভেতরে থাকে। নামগুলো OpenTelemetry মেনে চলে।",
      },
      changed: [{ kind: "add", text: { en: "4 spans, 9.8 s in total", bn: "4টা span, মোট 9.8 s" } }],
    },
    {
      title: { en: "lookup_order is slow", bn: "lookup_order ধীর" },
      body: {
        en: "The tool span execute_tool lookup_order takes 7.9 s of the 9.8 s. The two model calls take 1.2 s and 0.7 s. So the tool, not the model, takes most of the time.",
        bn: "tool span execute_tool lookup_order 9.8 s-এর মধ্যে 7.9 s নেয়। দুটো model call নেয় 1.2 s আর 0.7 s। তাই বেশির ভাগ সময় নেয় tool, model নয়।",
      },
      changed: [{ kind: "change", text: { en: "lookup_order: 7.9 s, 81%", bn: "lookup_order: ধীর, 7.9 s, 81%" } }],
    },
    {
      title: { en: "Build 30 tasks", bn: "30টা টাস্ক বানান" },
      body: {
        en: "Now the wrong answers. Anthropic says 20 to 50 simple tasks from real failures are a great start. The team writes 30 tasks from real tickets. A code-based grader checks the order status in the final answer.",
        bn: "এবার ভুল উত্তর। Anthropic বলে আসল ব্যর্থতা থেকে নেওয়া 20 থেকে 50টা সহজ task দিয়ে শুরু করা ভালো। টিম আসল ticket থেকে 30টা task লেখে। code-based grader চূড়ান্ত উত্তরে order status যাচাই করে।",
      },
      changed: [{ kind: "add", text: { en: "30 tasks and a code-based grader", bn: "30টা task আর code-based grader" } }],
    },
    {
      title: { en: "Run each 5 times", bn: "প্রতিটা 5 বার চালান" },
      body: {
        en: "An agent does not give the same answer each time, so one trial is not enough. Each task runs 5 trials: 30 × 5 = 150 runs. The five dots are one task. Which tries fail is an example.",
        bn: "agent প্রতিবার একই উত্তর দেয় না, তাই একটা trial যথেষ্ট নয়। প্রতিটা task 5টা trial চলে: 30 × 5 = 150 রান। পাঁচটা ডট একটা task। কোন চেষ্টা ব্যর্থ, সেটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "5 trials per task, 150 runs", bn: "প্রতি task-এ 5 trial, 150 রান" } }],
    },
    {
      title: { en: "pass@k and pass^k", bn: "pass@k আর pass^k" },
      body: {
        en: "pass@k is the chance of at least one correct result in k trials. pass^k is the chance that all k succeed. Move the slider. Example numbers: each try succeeds 80% of the time.",
        bn: "pass@k হলো k বার চেষ্টায় অন্তত একবার সঠিক হওয়ার সম্ভাবনা। pass^k হলো k বারের সবগুলো সঠিক হওয়ার সম্ভাবনা। স্লাইডার সরান। উদাহরণ সংখ্যা: প্রতি চেষ্টায় সফল হওয়ার সম্ভাবনা 80%।",
      },
      changed: [{ kind: "add", text: { en: "pass@5 99.97%, pass^5 32.77%", bn: "pass@5 হলো 99.97%, pass^5 32.77%" } }, { kind: "change", text: { en: "Slider k moves both bars", bn: "স্লাইডার k দুটো বারই সরায়" } }],
    },
    {
      title: { en: "Read the transcripts", bn: "ট্রান্সক্রিপ্ট পড়ুন" },
      body: {
        en: "Anthropic says you only know whether graders work if you read many transcripts and grades. In 4 tasks, the grader failed a correct answer that used other words.",
        bn: "Anthropic বলে অনেক transcript আর grade না পড়লে জানা যায় না grader ঠিক কাজ করছে কি না। 4টা task-এ grader একটা সঠিক উত্তরকে fail করেছিল, কারণ উত্তরটা অন্য শব্দে লেখা ছিল।",
      },
      changed: [{ kind: "add", text: { en: "Grader wrong on 4 of 30 tasks", bn: "30টার মধ্যে 4টা task-এ grader ভুল" } }],
    },
    {
      title: { en: "Fix the grader", bn: "grader ঠিক করুন" },
      body: {
        en: "A code-based grader can be brittle to valid variations. The team fixes the grader, not the agent. Test the grader too: a good answer in other words must pass, a bad answer must fail.",
        bn: "code-based grader অন্যভাবে লেখা সঠিক উত্তরে ভেঙে যেতে পারে। টিম agent নয়, grader ঠিক করে। grader-কেও টেস্ট করুন: অন্য শব্দের সঠিক উত্তর pass, ভুল উত্তর fail হতে হবে।",
      },
      changed: [{ kind: "change", text: { en: "Grader fixed, right answer passes", bn: "grader ঠিক, সঠিক উত্তর pass" } }],
    },
  ],
  learn: [
    { text: { en: "How a trace and its spans show the slow step", bn: "trace আর span কীভাবে ধীর ধাপ দেখায়" }, step: 2 },
    { text: { en: "What tasks, trials and graders are", bn: "task, trial আর grader কী" }, step: 4 },
    { text: { en: "Why one lucky try is not enough: pass@k vs pass^k", bn: "একটা ভাগ্যের চেষ্টা কেন যথেষ্ট নয়: pass@k বনাম pass^k" }, step: 5 },
    { text: { en: "Why you read transcripts and test the grader", bn: "কেন transcript পড়বেন আর grader টেস্ট করবেন" }, step: 6 },
  ],
  recap: {
    en: "A trace shows which step is slow. Evals show whether the result is good. With more trials pass@k rises and pass^k falls. Read transcripts: the grader may be the part that is wrong. The 80% try rate is an example.",
    bn: "trace দেখায় কোন ধাপ ধীর। eval দেখায় ফল ভালো কি না। trial বাড়লে pass@k বাড়ে আর pass^k কমে। transcript পড়ুন: ভুলটা grader-এর হতে পারে। 80% সফলতার হার একটা উদাহরণ।",
  },
};

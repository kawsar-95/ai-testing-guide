import type { VisualDef } from "./defs.ts";

/** The text of the agent-loop visual. The 4 tool calls and the 2 cents per turn are example numbers. */
export const DEF: VisualDef = {
  id: "ai-skills-ai-agents",
  title: { en: "The agent loop, turn by turn", bn: "এজেন্ট লুপ, টার্ন ধরে ধরে" },
  promise: {
    en: "Count turns as a model calls tools until it gives a plain answer, and hit a turn cap.",
    bn: "মডেল টুল কল করতে করতে সাদামাটা উত্তর দেওয়া পর্যন্ত টার্ন গুনুন, আর টার্ন সীমায় ঠেকে যান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Goal goes to model", bn: "লক্ষ্য যায় মডেলের কাছে" },
      body: {
        en: "You give the agent a goal. Claude gets your prompt, the system prompt, the tool definitions, and the conversation so far.",
        bn: "আপনি এজেন্টকে একটা লক্ষ্য দেন। Claude আপনার প্রম্পট, system prompt, টুলের সংজ্ঞা আর এখন পর্যন্ত কথোপকথন পায়।",
      },
      changed: [{ kind: "add", text: { en: "Goal goes to the model", bn: "লক্ষ্য মডেলের কাছে যায়" } }],
    },
    {
      title: { en: "Model asks for a tool", bn: "মডেল একটা টুল চায়" },
      body: {
        en: "Claude answers with a tool call. In the API it stops with stop_reason: tool_use and a tool_use block.",
        bn: "Claude একটা টুল কল দিয়ে উত্তর দেয়। API-তে সে stop_reason: tool_use আর একটা tool_use ব্লক দিয়ে থামে।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: tool_use", bn: "থামার কারণ: tool_use" } }, { kind: "add", text: { en: "Turn 1 starts", bn: "টার্ন 1 শুরু" } }],
    },
    {
      title: { en: "Tool runs", bn: "টুল চলে" },
      body: {
        en: "Your code, or the SDK, runs the tool. Here it runs the tests. The model waits for the result.",
        bn: "আপনার কোড, বা SDK, টুলটা চালায়। এখানে সে টেস্ট চালায়। মডেল ফলাফলের জন্য অপেক্ষা করে।",
      },
      changed: [{ kind: "add", text: { en: "The tool runs", bn: "টুল চলে" } }],
    },
    {
      title: { en: "Result goes back", bn: "ফলাফল ফিরে যায়" },
      body: {
        en: "The result goes back to Claude as a tool_result. One full cycle of tool calls and results is one turn.",
        bn: "ফলাফল tool_result হিসেবে Claude-কে ফেরত যায়। টুল কল আর ফলাফলের একটা পুরো চক্র হলো এক টার্ন।",
      },
      changed: [{ kind: "add", text: { en: "tool_result goes back", bn: "tool_result ফেরত যায়" } }],
    },
    {
      title: { en: "Loop repeats", bn: "লুপ আবার চলে" },
      body: {
        en: "The cycle repeats, one turn each time. In this example the task needs 4 tool calls, so 4 turns are used. Each turn costs 2 cents (example numbers).",
        bn: "চক্র বারবার চলে, প্রতিবার এক টার্ন। এই উদাহরণে কাজটায় 4টা টুল কল লাগে, তাই 4 টার্ন যায়। প্রতি টার্নে 2 সেন্ট (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Turns: 4 of 5 (example)", bn: "টার্ন: 4 / 5 (উদাহরণ)" } }],
    },
    {
      title: { en: "Answer, no tool call", bn: "উত্তর, টুল কল নেই" },
      body: {
        en: "Claude answers with no tool call, so the loop ends. The text-only answer needs one more turn: 5 turns in all (example numbers).",
        bn: "Claude টুল কল ছাড়া উত্তর দেয়, তাই লুপ শেষ হয়। টেক্সট-মাত্র উত্তরের জন্য আরও এক টার্ন লাগে: মোট 5 টার্ন (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Final turn: text only", bn: "শেষ টার্ন: শুধু টেক্সট" } }, { kind: "change", text: { en: "Loop ends: 5 turns", bn: "লুপ শেষ: 5 টার্ন" } }],
    },
    {
      title: { en: "Hook blocks a call", bn: "হুক কল আটকায়" },
      body: {
        en: "You keep control. A PreToolUse hook can reject a tool call before it runs. The tool never runs.",
        bn: "নিয়ন্ত্রণ আপনার হাতে। একটা PreToolUse hook কোনো টুল কল চলার আগেই আটকাতে পারে। টুলটা চলেই না।",
      },
      changed: [{ kind: "add", text: { en: "PreToolUse hook", bn: "PreToolUse হুক" } }, { kind: "change", text: { en: "Tool call blocked", bn: "টুল কল আটকানো" } }],
    },
    {
      title: { en: "max_turns stops it", bn: "max_turns থামিয়ে দেয়" },
      body: {
        en: "max_turns caps the turns. With a cap of 4, the loop halts before the answer. Drag the slider. By default there is no cap.",
        bn: "max_turns টার্নের সংখ্যা বেঁধে দেয়। সীমা 4 হলে লুপ উত্তরের আগেই থেমে যায়। স্লাইডার টানুন। ডিফল্টভাবে কোনো সীমা নেই।",
      },
      changed: [{ kind: "add", text: { en: "Slider: max_turns", bn: "স্লাইডার: max_turns" } }, { kind: "change", text: { en: "Cap 4: no answer", bn: "সীমা 4: উত্তর নেই" } }],
    },
  ],
  learn: [
    { text: { en: "How the goal, tool call and result cycle works", bn: "লক্ষ্য, টুল কল ও ফলাফলের চক্র কীভাবে চলে" }, step: 3 },
    { text: { en: "What one turn is", bn: "এক টার্ন কী" }, step: 3 },
    { text: { en: "The loop ends on an answer with no tool call", bn: "টুল কল ছাড়া উত্তরে লুপ শেষ হয়" }, step: 5 },
    { text: { en: "A hook can block a tool call", bn: "হুক একটা টুল কল আটকাতে পারে" }, step: 6 },
    { text: { en: "How max_turns cuts the loop short", bn: "max_turns কীভাবে লুপ থামায়" }, step: 7 },
  ],
  recap: {
    en: "The loop ends only when the model answers with no tool call. The final answer needs one more turn, so a low max_turns stops the task before it. The numbers are examples.",
    bn: "মডেল টুল কল ছাড়া উত্তর দিলেই শুধু লুপ শেষ হয়। শেষ উত্তরের জন্য আরও এক টার্ন লাগে, তাই কম max_turns কাজটা তার আগেই থামিয়ে দেয়। সংখ্যাগুলো উদাহরণ।",
  },
};

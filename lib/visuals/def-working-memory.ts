import type { VisualDef } from "./defs.ts";

/** The text of the working-memory visual. The token numbers are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "working-memory",
  title: { en: "The context window fills up", bn: "context window ভরে যায়" },
  promise: {
    en: "Watch each step add to the window until an early rule is far away. Then switch to many tools.",
    bn: "প্রতিটা ধাপ কীভাবে window ভরে, দেখুন, যতক্ষণ না শুরুর নিয়মটা অনেক দূরে চলে যায়। তারপর অনেক টুলে বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "First request", bn: "প্রথম অনুরোধ" },
      body: {
        en: "The first request holds the system prompt, the tool definitions, and the tester's message with the rule “Do not change test data”. The window is almost empty. Example numbers.",
        bn: "প্রথম অনুরোধে আছে system prompt, টুলের definition আর টেস্টারের বার্তা, যাতে নিয়ম “test data বদলাবেন না”। window প্রায় খালি। উদাহরণ সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "System prompt, tools, first message", bn: "system prompt, টুল, প্রথম বার্তা" } },
        { kind: "add", text: { en: "Early rule in the window", bn: "শুরুর নিয়ম window-এ" } },
      ],
    },
    {
      title: { en: "Tools read files", bn: "টুল ফাইল পড়ে" },
      body: {
        en: "The assistant reads the test file and the log of the failed run. Each read is a tool result, and it uses new space in the window.",
        bn: "assistant test file আর ব্যর্থ রানের লগ পড়ে। প্রতিটা পড়া একটা tool result, আর তা window-এ নতুন জায়গা নেয়।",
      },
      changed: [{ kind: "add", text: { en: "Two tool results", bn: "দুটো tool result" } }],
    },
    {
      title: { en: "Results join the request", bn: "ফলাফল অনুরোধে যায়" },
      body: {
        en: "Both tool results go into the next request. The agent sends the system prompt, the tools, and all messages again, with the new results added.",
        bn: "দুটো tool result-ই পরের অনুরোধে যায়। agent system prompt, টুল আর সব বার্তা আবার পাঠায়, নতুন ফলাফল যোগ করে।",
      },
      changed: [{ kind: "change", text: { en: "Used tokens: 17.5k", bn: "ব্যবহৃত: 17.5k" } }],
    },
    {
      title: { en: "The window grows", bn: "window বড় হয়" },
      body: {
        en: "Each step adds a message and a tool result, then a new request goes out. So working memory grows with each step. Here, 5k tokens per step (example numbers).",
        bn: "প্রতিটা ধাপে একটা বার্তা আর একটা tool result যোগ হয়, তারপর নতুন অনুরোধ যায়। তাই প্রতি ধাপে working memory বড় হয়। এখানে ধাপপ্রতি 5k (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "change", text: { en: "10 agent steps in the window", bn: "window-এ ১০টা agent ধাপ" } },
        { kind: "change", text: { en: "Free space shrinks", bn: "খালি জায়গা কমে" } },
      ],
    },
    {
      title: { en: "The rule drifts away", bn: "নিয়ম দূরে সরে যায়" },
      body: {
        en: "The rule is still in the window, but far from the end. Accuracy and recall drop as tokens grow (context rot). So the tester checks the final diff.",
        bn: "নিয়মটা এখনো window-এ আছে, কিন্তু শেষ থেকে অনেক দূরে। token বাড়লে accuracy আর recall কমে (context rot)। তাই টেস্টার final diff দেখে নেন।",
      },
      changed: [
        { kind: "add", text: { en: "Distance from the rule", bn: "নিয়ম থেকে দূরত্ব" } },
        { kind: "add", text: { en: "Check the diff", bn: "diff দেখুন" } },
      ],
    },
    {
      title: { en: "Near the limit", bn: "সীমার কাছে" },
      body: {
        en: "Input plus max_tokens must fit in the window. If not, Claude 4.5 models and newer stop with model_context_window_exceeded. Many tools use space before the chat starts. Try the switch.",
        bn: "input আর max_tokens window-এ ঢুকতে হবে। না ঢুকলে Claude 4.5 আর নতুন model model_context_window_exceeded দিয়ে থামে। অনেক টুল চ্যাটের আগেই জায়গা নেয়। সুইচ চেপে দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Fit check: used + max_tokens", bn: "ফিট পরীক্ষা: used + max_tokens" } },
        { kind: "change", text: { en: "Many tools: no room left", bn: "অনেক টুল: জায়গা নেই" } },
      ],
    },
    {
      title: { en: "New session, empty", bn: "নতুন session, খালি" },
      body: {
        en: "The next day the tester opens a new session. The window is empty again and the rule is not in it. A rule that must last belongs in a long-term store, such as a project file.",
        bn: "পরের দিন টেস্টার নতুন session খোলেন। window আবার খালি, আর নিয়মটা তাতে নেই। যে নিয়ম টিকে থাকতে হবে, তা long-term store-এ রাখুন, যেমন project file।",
      },
      changed: [
        { kind: "change", text: { en: "Window reset to the start", bn: "window শুরুতে ফিরল" } },
        { kind: "change", text: { en: "The rule is gone", bn: "নিয়মটা নেই" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What takes space in the context window", bn: "context window-এ কী কী জায়গা নেয়" }, step: 0 },
    { text: { en: "Why working memory grows each step", bn: "প্রতি ধাপে working memory কেন বড় হয়" }, step: 3 },
    { text: { en: "Why an early rule can drift away", bn: "শুরুর নিয়ম কেন দূরে সরে যেতে পারে" }, step: 4 },
    { text: { en: "Why many tools leave less room", bn: "অনেক টুল কেন জায়গা কমায়" }, step: 5 },
    { text: { en: "Why a new session starts empty", bn: "নতুন session কেন খালি শুরু হয়" }, step: 6 },
  ],
  recap: {
    en: "Everything in the request uses space in the window, and it grows with each step. Many tools take space before any chat. An early rule drifts far back, so check the result. The numbers are examples.",
    bn: "অনুরোধের সবকিছু window-এ জায়গা নেয়, আর প্রতি ধাপে তা বাড়ে। অনেক টুল চ্যাটের আগেই জায়গা নেয়। শুরুর নিয়ম অনেক পেছনে চলে যায়, তাই ফলাফল পরীক্ষা করুন। সংখ্যাগুলো উদাহরণ।",
  },
};

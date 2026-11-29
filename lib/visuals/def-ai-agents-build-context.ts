import type { VisualDef } from "./defs.ts";

/** The text of the "build context" visual. All token numbers are example numbers. */
export const DEF: VisualDef = {
  id: "ai-agents-build-context",
  title: { en: "The context window fills up", bn: "context window ভরে যায়" },
  promise: {
    en: "Watch each turn add tokens to the window until compaction drops a rule that only lived in the first prompt.",
    bn: "প্রতিটা টার্ন window-তে কত token যোগ করে দেখুন, শেষে compaction এমন একটা নিয়ম ফেলে দেয় যেটা শুধু প্রথম প্রম্পটে ছিল।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Turn 1: fixed parts", bn: "টার্ন 1: স্থির অংশ" },
      body: {
        en: "The harness builds the request: system prompt, CLAUDE.md, tool definitions, and the task. The task holds the rule “do not edit any test file”. Token numbers here are example numbers.",
        bn: "harness অনুরোধ বানায়: system prompt, CLAUDE.md, tool definition আর কাজটা। কাজে আছে নিয়মটা “কোনো test file edit করবে না”। এখানকার token সংখ্যা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "System, CLAUDE.md, tools, prompt", bn: "system, CLAUDE.md, tools, প্রম্পট" } }, { kind: "add", text: { en: "Rule in the first prompt", bn: "নিয়ম প্রথম প্রম্পটে" } }],
    },
    {
      title: { en: "Turn 2: a CI log", bn: "টার্ন 2: একটা CI log" },
      body: {
        en: "A Bash command returns the 6,000-line CI log. The context does not reset between turns, so the log is added to the history. The slider sets its size (example numbers).",
        bn: "একটা Bash command 6,000 লাইনের CI log ফেরত দেয়। টার্নের মাঝে context মুছে যায় না, তাই log হিস্ট্রিতে যোগ হয়। স্লাইডার এর আকার ঠিক করে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "CI log in the history", bn: "হিস্ট্রিতে CI log" } }],
    },
    {
      title: { en: "Turn 3: a source file", bn: "টার্ন 3: একটা source file" },
      body: {
        en: "A Read call returns checkout.ts. One big file or one verbose command can use thousands of tokens in a single turn. The bar jumps again.",
        bn: "একটা Read call checkout.ts ফেরত দেয়। একটা বড় file বা লম্বা command এক টার্নেই হাজার হাজার token নিতে পারে। বার আবার লাফ দেয়।",
      },
      changed: [{ kind: "add", text: { en: "checkout.ts in the history", bn: "হিস্ট্রিতে checkout.ts" } }],
    },
    {
      title: { en: "Near the limit", bn: "সীমার কাছে" },
      body: {
        en: "More small turns pile up. At turn 14 with the default size, the window passes the example threshold of 90%. Move the slider: bigger outputs bring compaction sooner.",
        bn: "আরও ছোট টার্ন জমে। ডিফল্ট আকারে টার্ন 14-এ window নমুনা সীমা ৯০%-এর বেশি হয়। স্লাইডার সরান: বড় output হলে compaction আগে আসে।",
      },
      changed: [{ kind: "change", text: { en: "Window passes 90% of the limit", bn: "window সীমার ৯০% ছাড়ায়" } }],
    },
    {
      title: { en: "Compaction summarizes", bn: "compaction সারাংশ করে" },
      body: {
        en: "The SDK compacts the history. Compaction replaces older messages with a summary. The window drops to the fixed parts plus a short summary (example: 6k).",
        bn: "SDK হিস্ট্রি compact করে। Compaction পুরোনো message-এর জায়গায় একটা সারাংশ রাখে। window নেমে আসে স্থির অংশ আর একটা ছোট সারাংশে (উদাহরণ: 6k)।",
      },
      changed: [{ kind: "change", text: { en: "History becomes a summary", bn: "হিস্ট্রি হয় সারাংশ" } }],
    },
    {
      title: { en: "Rule lost", bn: "নিয়ম হারাল" },
      body: {
        en: "The rule was only in the first prompt. An instruction from early in the conversation may be lost, and here the summary does not hold it. The agent can now edit a test.",
        bn: "নিয়মটা শুধু প্রথম প্রম্পটে ছিল। শুরুর দিকের নির্দেশ হারিয়ে যেতে পারে, আর এখানে সারাংশে এটা নেই। এখন agent একটা test edit করতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Rule gone from the context", bn: "context থেকে নিয়ম গেছে" } }],
    },
    {
      title: { en: "Move rule to CLAUDE.md", bn: "নিয়ম CLAUDE.md-তে" },
      body: {
        en: "The team moves the rule to CLAUDE.md. Its full text goes into every request, so compaction cannot drop it. The rule costs about 100 tokens (example).",
        bn: "টিম নিয়মটা CLAUDE.md-তে সরায়। এর পুরো text প্রতিটা অনুরোধে যায়, তাই compaction এটা ফেলতে পারে না। নিয়মটার খরচ প্রায় 100 token (উদাহরণ)।",
      },
      changed: [{ kind: "change", text: { en: "Rule now in CLAUDE.md", bn: "নিয়ম এখন CLAUDE.md-তে" } }],
    },
    {
      title: { en: "Rule stays, file still big", bn: "নিয়ম থাকে, file বড়" },
      body: {
        en: "After the next compaction the rule is still there, because CLAUDE.md is re-injected. But reading the big file again takes the same space. A subagent could return only a summary.",
        bn: "পরের compaction-এর পরেও নিয়মটা থাকে, কারণ CLAUDE.md আবার ঢোকানো হয়। কিন্তু বড় file আবার পড়লে একই জায়গা লাগে। subagent শুধু একটা সারাংশ ফেরত দিতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Rule survives compaction", bn: "compaction-এ নিয়ম টেকে" } }, { kind: "add", text: { en: "Big file read again", bn: "বড় file আবার পড়া" } }],
    },
  ],
  learn: [
    { text: { en: "What fills the context window", bn: "context window কীসে ভরে" }, step: 2 },
    { text: { en: "Why big tool outputs bring compaction sooner", bn: "বড় tool output কেন compaction আগে আনে" }, step: 3 },
    { text: { en: "What compaction does to the history", bn: "compaction হিস্ট্রির কী করে" }, step: 4 },
    { text: { en: "Why a rule in the first prompt can be lost", bn: "প্রথম প্রম্পটের নিয়ম কেন হারাতে পারে" }, step: 5 },
    { text: { en: "Why CLAUDE.md keeps a rule", bn: "CLAUDE.md কেন নিয়মটা রাখে" }, step: 6 },
  ],
  recap: {
    en: "Every turn adds to the window, and big tool outputs add the most. Compaction swaps the history for a summary and can drop a rule from the first prompt. Put lasting rules in CLAUDE.md. Token numbers are examples.",
    bn: "প্রতিটা টার্ন window-তে যোগ করে, আর বড় tool output সবচেয়ে বেশি। Compaction হিস্ট্রির জায়গায় সারাংশ রাখে আর প্রথম প্রম্পটের নিয়ম ফেলে দিতে পারে। স্থায়ী নিয়ম CLAUDE.md-তে রাখুন। token সংখ্যাগুলো উদাহরণ।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the context window visual. The token numbers are example numbers, except the 1M window. */
export const DEF: VisualDef = {
  id: "harness-context-window",
  title: { en: "The window fills, then compacts", bn: "উইন্ডো ভরে, তারপর compaction হয়" },
  promise: {
    en: "Fill the window with a chat and watch compaction swap old messages for a summary. Then see which rule survives.",
    bn: "চ্যাট দিয়ে উইন্ডো ভরুন আর দেখুন compaction পুরোনো মেসেজের জায়গায় একটা সারসংক্ষেপ বসায়। তারপর দেখুন কোন নিয়মটা টিকে থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The request carries all", bn: "রিকোয়েস্টে সব থাকে" },
      body: {
        en: "The model has no memory between requests. The harness sends the system instructions, CLAUDE.md and the chat each time. Everything in the request counts toward the window. Token counts here are example numbers.",
        bn: "দুটো রিকোয়েস্টের মাঝে মডেলের কোনো মেমরি নেই। harness প্রতিবার system instructions, CLAUDE.md আর চ্যাট পাঠায়। রিকোয়েস্টের সবকিছু উইন্ডোতে গোনা হয়। এখানকার টোকেন সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Window: up to 1M tokens", bn: "উইন্ডো: 1M টোকেন পর্যন্ত" } }, { kind: "add", text: { en: "Early rule: use tabs", bn: "শুরুর নিয়ম: use tabs" } }],
    },
    {
      title: { en: "The chat grows", bn: "চ্যাট বড় হয়" },
      body: {
        en: "Each message you and the model write is sent again with the next request. So the chat segment of the window grows. System instructions and CLAUDE.md stay small.",
        bn: "আপনি আর মডেল যত মেসেজ লেখেন, পরের রিকোয়েস্টে সেগুলো আবার যায়। তাই উইন্ডোতে চ্যাটের অংশ বড় হয়। system instructions আর CLAUDE.md ছোটই থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Chat segment grows", bn: "চ্যাটের অংশ বাড়ে" } }],
    },
    {
      title: { en: "Tool results fill it", bn: "টুল ফলাফল ভরে দেয়" },
      body: {
        en: "File contents and command outputs come back as tool results. They count too, and they are often the biggest part. The window is now about half full.",
        bn: "ফাইলের লেখা আর কমান্ডের আউটপুট tool result হয়ে ফেরে। এগুলোও গোনা হয়, আর প্রায়ই এগুলোই সবচেয়ে বড় অংশ। উইন্ডো এখন প্রায় অর্ধেক ভরা।",
      },
      changed: [{ kind: "add", text: { en: "Tool results segment", bn: "টুল ফলাফলের অংশ" } }],
    },
    {
      title: { en: "Near the limit", bn: "সীমার কাছে" },
      body: {
        en: "When the window comes near the limit, Claude Code manages the context automatically. We use 90% as an example trigger. More tokens can also mean lower accuracy: the docs call this context rot.",
        bn: "উইন্ডো সীমার কাছে এলে Claude Code নিজে কনটেক্সট সামলায়। উদাহরণ হিসেবে আমরা 90% ধরেছি। টোকেন বাড়লে নির্ভুলতা কমতেও পারে: ডকুমেন্টেশন একে context rot বলে।",
      },
      changed: [{ kind: "change", text: { en: "Window used: 90%", bn: "ব্যবহৃত উইন্ডো: 90%" } }],
    },
    {
      title: { en: "Compaction makes a summary", bn: "compaction সারসংক্ষেপ বানায়" },
      body: {
        en: "Claude Code replaces the old messages with a summary. It keeps your requests and the key code. Here the summary is 10% of the old size (an example). The window drops to about 11%.",
        bn: "Claude Code পুরোনো মেসেজের জায়গায় একটা সারসংক্ষেপ বসায়। তাতে আপনার রিকোয়েস্ট আর গুরুত্বপূর্ণ কোড থাকে। এখানে সারসংক্ষেপ পুরোনোর 10% (উদাহরণ)। উইন্ডো নেমে প্রায় 11% হয়।",
      },
      changed: [{ kind: "add", text: { en: "Summary replaces old chat", bn: "সারসংক্ষেপ পুরোনো চ্যাটের জায়গায়" } }, { kind: "change", text: { en: "Tokens freed: 792k", bn: "খালি টোকেন: 792k" } }],
    },
    {
      title: { en: "An early rule is lost", bn: "শুরুর নিয়ম হারায়" },
      body: {
        en: "Detailed instructions from early in the chat can be lost in the summary. With the rule only in the chat, the next request no longer carries it. The agent stops following it.",
        bn: "চ্যাটের শুরুর বিস্তারিত নির্দেশ সারসংক্ষেপে হারিয়ে যেতে পারে। নিয়মটা শুধু চ্যাটে থাকলে পরের রিকোয়েস্টে সেটা আর যায় না। এজেন্ট নিয়মটা মানা বন্ধ করে।",
      },
      changed: [{ kind: "change", text: { en: "Rule in chat: lost", bn: "চ্যাটের নিয়ম: হারিয়েছে" } }],
    },
    {
      title: { en: "CLAUDE.md keeps it", bn: "CLAUDE.md রেখে দেয়" },
      body: {
        en: "Use the switch to put the rule in CLAUDE.md. That file is sent again with every request, so compaction cannot remove it. Put rules that must stay in CLAUDE.md, not only in the chat.",
        bn: "সুইচ দিয়ে নিয়মটা CLAUDE.md-তে রাখুন। ওই ফাইল প্রতিটা রিকোয়েস্টে আবার পাঠানো হয়, তাই compaction সেটা সরাতে পারে না। জরুরি নিয়ম শুধু চ্যাটে না রেখে CLAUDE.md-তে রাখুন।",
      },
      changed: [{ kind: "add", text: { en: "Rule in CLAUDE.md survives", bn: "CLAUDE.md-এর নিয়ম টিকে থাকে" } }],
    },
    {
      title: { en: "/context shows usage", bn: "/context ব্যবহার দেখায়" },
      body: {
        en: "Run /context to see what uses the space in the window. Run /compact with a focus, for example /compact focus on the API changes, to tell Claude what to keep.",
        bn: "উইন্ডোর জায়গা কী দিয়ে ভরেছে দেখতে /context চালান। Claude-কে কী রাখতে হবে বলতে একটা ফোকাস দিয়ে /compact চালান, যেমন /compact focus on the API changes।",
      },
      changed: [{ kind: "add", text: { en: "Command: /context", bn: "কমান্ড: /context" } }],
    },
  ],
  learn: [
    { text: { en: "What counts toward the context window", bn: "কনটেক্সট উইন্ডোতে কী কী গোনা হয়" }, step: 2 },
    { text: { en: "What compaction does to old messages", bn: "compaction পুরোনো মেসেজের সঙ্গে কী করে" }, step: 4 },
    { text: { en: "Why a rule only in the chat can be lost", bn: "শুধু চ্যাটের নিয়ম কেন হারাতে পারে" }, step: 5 },
    { text: { en: "Why rules belong in CLAUDE.md", bn: "নিয়ম কেন CLAUDE.md-তে রাখবেন" }, step: 6 },
  ],
  recap: {
    en: "The window holds the system instructions, CLAUDE.md, the chat and the tool results. Compaction swaps old messages for a summary, and a rule only in the chat can be lost. A rule in CLAUDE.md stays. Token numbers are examples.",
    bn: "উইন্ডোতে থাকে system instructions, CLAUDE.md, চ্যাট আর tool result। compaction পুরোনো মেসেজের জায়গায় সারসংক্ষেপ বসায়, আর শুধু চ্যাটের নিয়ম হারাতে পারে। CLAUDE.md-এর নিয়ম থাকে। টোকেন সংখ্যা উদাহরণ।",
  },
};

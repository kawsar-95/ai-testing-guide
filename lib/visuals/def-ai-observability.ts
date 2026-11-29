import type { VisualDef } from "./defs.ts";

/** The text of the AI observability visual. */
export const DEF: VisualDef = {
  id: "ai-observability",
  title: { en: "One request, one trace", bn: "একটা রিকুয়েস্ট, একটা ট্রেস" },
  promise: {
    en: "Open the trace of one slow request and find the slow tool span and the huge input in the spans.",
    bn: "একটা ধীর রিকুয়েস্টের ট্রেস খুলুন আর স্প্যানগুলোর মধ্যে ধীর টুল স্প্যান ও বিশাল ইনপুট খুঁজে নিন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A request starts", bn: "রিকুয়েস্ট শুরু হয়" },
      body: {
        en: "One user request reaches the app. A trace shows the full path of this one request. Its root span is the request.",
        bn: "একটা ব্যবহারকারীর রিকুয়েস্ট অ্যাপে আসে। ট্রেস এই এক রিকুয়েস্টের পুরো পথ দেখায়। এর রুট স্প্যান হলো রিকুয়েস্টটা।",
      },
      changed: [{ kind: "add", text: { en: "Root span: the request", bn: "রুট স্প্যান: রিকুয়েস্ট" } }],
    },
    {
      title: { en: "A chat span opens", bn: "chat স্প্যান খোলে" },
      body: {
        en: "A model call is one unit of work, so it gets its own span. The name is the operation and the model: chat claude-sonnet-5-5.",
        bn: "একটা মডেল কল কাজের একটা অংশ, তাই সে নিজের স্প্যান পায়। নাম হলো অপারেশন ও মডেল: chat claude-sonnet-5-5।",
      },
      changed: [{ kind: "add", text: { en: "Span: chat claude-sonnet-5-5", bn: "স্প্যান: chat claude-sonnet-5-5" } }],
    },
    {
      title: { en: "Attributes recorded", bn: "অ্যাট্রিবিউট রেকর্ড হয়" },
      body: {
        en: "The span holds gen_ai.usage.input_tokens, near 90,000 here, and the finish reason. The 5 s for this span is an example number.",
        bn: "স্প্যানে থাকে gen_ai.usage.input_tokens, এখানে প্রায় 90,000, আর থামার কারণ। এই স্প্যানের 5 s একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "input_tokens: 90,000", bn: "ইনপুট input_tokens: 90,000" } }, { kind: "add", text: { en: "finish_reasons", bn: "থামার কারণ finish_reasons" } }],
    },
    {
      title: { en: "A tool span opens", bn: "টুল স্প্যান খোলে" },
      body: {
        en: "The model calls a tool that reads the ticket. A tool call gets its own span, with the operation name execute_tool. It takes 35 s.",
        bn: "মডেল একটা টুল কল করে, যা টিকিট পড়ে। টুল কল নিজের স্প্যান পায়, অপারেশনের নাম execute_tool। এতে 35 s লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Span: execute_tool, 35 s", bn: "স্প্যান: execute_tool, 35 s" } }, { kind: "change", text: { en: "Total: 40 s", bn: "মোট: 40 s" } }],
    },
    {
      title: { en: "Retries stay inside", bn: "রিট্রাই ভেতরেই থাকে" },
      body: {
        en: "The ticket system is slow, so the client tries again. The span covers the whole operation with all its retries, so the time shows in one place.",
        bn: "টিকিট সিস্টেম ধীর, তাই ক্লায়েন্ট আবার চেষ্টা করে। স্প্যান সব রিট্রাইসহ পুরো অপারেশন ঢাকে, তাই সময়টা এক জায়গায় দেখা যায়।",
      },
      changed: [{ kind: "add", text: { en: "All retries inside one span", bn: "সব রিট্রাই এক স্প্যানে" } }],
    },
    {
      title: { en: "Read the trace", bn: "ট্রেস পড়ুন" },
      body: {
        en: "Now the cause is clear. The tool span is the slow step, and the chat span has a huge input because the tool sent the full ticket history.",
        bn: "এবার কারণ পরিষ্কার। টুল স্প্যান ধীর ধাপ, আর chat স্প্যানের ইনপুট বিশাল, কারণ টুল টিকিটের পুরো ইতিহাস পাঠিয়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Slow step: execute_tool", bn: "ধীর ধাপ: execute_tool" } }, { kind: "add", text: { en: "Cause: full ticket history", bn: "কারণ: টিকিটের পুরো ইতিহাস" } }],
    },
    {
      title: { en: "Prompt text is opt-in", bn: "প্রম্পট টেক্সট নিজে চালু করতে হয়" },
      body: {
        en: "Prompt and answer text can go in gen_ai.input.messages, but you must turn it on. It is likely to hold personal data. Try the switch.",
        bn: "প্রম্পট ও উত্তরের টেক্সট gen_ai.input.messages-এ যেতে পারে, কিন্তু নিজে চালু করতে হয়। এতে ব্যক্তিগত ডেটা থাকার সম্ভাবনা বেশি। সুইচটা চেপে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Opt-in: prompt and answer text", bn: "নিজে চালু: প্রম্পট ও উত্তরের টেক্সট" } }],
    },
  ],
  learn: [
    { text: { en: "A trace is one request made of spans", bn: "ট্রেস হলো স্প্যান দিয়ে তৈরি একটা রিকুয়েস্ট" }, step: 1 },
    { text: { en: "What a model call span records", bn: "মডেল কল স্প্যান কী রেকর্ড করে" }, step: 2 },
    { text: { en: "A tool call is an execute_tool span", bn: "টুল কল হলো একটা execute_tool স্প্যান" }, step: 3 },
    { text: { en: "One span covers all retries", bn: "একটা স্প্যান সব রিট্রাই ঢাকে" }, step: 4 },
    { text: { en: "Why prompt text is opt-in", bn: "প্রম্পট টেক্সট কেন নিজে চালু করতে হয়" }, step: 6 },
  ],
  recap: {
    en: "A trace holds a span for each model call and tool call. One span covers all retries. Prompt and answer text is opt-in, because it may hold personal data. The 5 s is an example number.",
    bn: "ট্রেসে প্রতিটা মডেল কল ও টুল কলের জন্য একটা স্প্যান থাকে। একটা স্প্যান সব রিট্রাই ঢাকে। প্রম্পট ও উত্তরের টেক্সট নিজে চালু করতে হয়, কারণ এতে ব্যক্তিগত ডেটা থাকতে পারে। 5 s একটা উদাহরণ সংখ্যা।",
  },
};

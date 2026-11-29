import type { VisualDef } from "./defs.ts";

/** The text of the Building Chatbots visual. */
export const DEF: VisualDef = {
  id: "building-chatbots",
  title: { en: "A chat history that grows", bn: "একটা চ্যাট ইতিহাস যা বাড়তে থাকে" },
  promise: {
    en: "Watch each turn resend all earlier turns, then switch trimming on and off to see the window.",
    bn: "দেখুন প্রতিটা পালা আগের সব পালা আবার পাঠায়, তারপর ছাঁটাই চালু-বন্ধ করে উইন্ডোটা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Turn 1 goes alone", bn: "পালা 1 একা যায়" },
      body: {
        en: "The user writes: “My order 4471 has not arrived.” The request holds 1 message. The window is almost empty. Token numbers here are example numbers.",
        bn: "ব্যবহারকারী লেখেন: “My order 4471 has not arrived.” অনুরোধে 1টা মেসেজ আছে। উইন্ডো প্রায় খালি। এখানকার টোকেন সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Request: 1 message", bn: "অনুরোধ: 1টা মেসেজ" } }],
    },
    {
      title: { en: "Turn 2 resends turn 1", bn: "পালা 2 আগেরটা পাঠায়" },
      body: {
        en: "The API is stateless, so the app sends turn 1, the reply, and the new message. The request now holds 3 messages. The model remembers nothing between requests.",
        bn: "API stateless, তাই অ্যাপ পালা 1, উত্তর আর নতুন মেসেজ পাঠায়। অনুরোধে এখন 3টা মেসেজ। অনুরোধের মাঝে মডেল কিছু মনে রাখে না।",
      },
      changed: [{ kind: "change", text: { en: "Request: 3 messages", bn: "অনুরোধ: 3টা মেসেজ" } }],
    },
    {
      title: { en: "The window fills", bn: "উইন্ডো ভরতে থাকে" },
      body: {
        en: "Each message and reply stays in the context window, so the input grows with every turn. At turn 10 the request holds 19 messages. Example numbers: 200 tokens each.",
        bn: "প্রতিটা মেসেজ আর উত্তর কনটেক্সট উইন্ডোতে থেকে যায়, তাই প্রতি পালায় ইনপুট বাড়ে। পালা 10-এ অনুরোধে 19টা মেসেজ। উদাহরণ: প্রতিটা 200 টোকেন।",
      },
      changed: [{ kind: "change", text: { en: "Request: 19 messages", bn: "অনুরোধ: 19টা মেসেজ" } }, { kind: "add", text: { en: "Window bar: 24% full", bn: "উইন্ডো বার: 24% ভরা" } }],
    },
    {
      title: { en: "Turn 40: order forgotten", bn: "পালা 40: অর্ডার ভুলে গেল" },
      body: {
        en: "After 40 turns the history is long. Accuracy and recall drop (context rot), so the bot forgets order 4471 from turn 1. Answers also get slower and cost more.",
        bn: "40 পালার পর ইতিহাস লম্বা। নির্ভুলতা ও মনে রাখার ক্ষমতা কমে (context rot), তাই বট পালা 1-এর অর্ডার 4471 ভুলে যায়। উত্তর ধীর হয়, খরচও বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Request: 79 messages", bn: "অনুরোধ: 79টা মেসেজ" } }, { kind: "add", text: { en: "Bot forgets order 4471", bn: "বট 4471 ভুলে যায়" } }],
    },
    {
      title: { en: "Keep the last 20", bn: "শেষ 20টা রাখুন" },
      body: {
        en: "Trim: before each call, keep only the last 20 messages. The bar levels off at 20 messages. But turn 1 is cut, so the order number is gone. Use the switch to compare.",
        bn: "Trim: প্রতিটা কলের আগে শুধু শেষ 20টা মেসেজ রাখুন। বার 20টা মেসেজে থেমে যায়। কিন্তু পালা 1 কাটা পড়ে, তাই অর্ডার নম্বর হারায়। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "change", text: { en: "Request: 20 messages", bn: "অনুরোধ: 20টা মেসেজ" } }, { kind: "change", text: { en: "Order 4471 is cut", bn: "অর্ডার 4471 কাটা পড়ল" } }],
    },
    {
      title: { en: "Summary replaces old turns", bn: "সারাংশ পুরোনো পালা নেয়" },
      body: {
        en: "Summarize: replace older messages with a short summary that keeps the order number and the address. The request is 20 messages plus the summary. Summary size is an example number.",
        bn: "Summarize: পুরোনো মেসেজের জায়গায় একটা ছোট সারাংশ রাখুন, যাতে অর্ডার নম্বর আর ঠিকানা থাকে। অনুরোধ হলো 20টা মেসেজ আর সারাংশ। সারাংশের আকার উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Summary keeps order 4471", bn: "সারাংশে 4471 থাকে" } }, { kind: "change", text: { en: "Request: 20 + summary", bn: "অনুরোধ: 20 + সারাংশ" } }],
    },
    {
      title: { en: "Thread ID per user", bn: "প্রতি ব্যবহারকারীর thread ID" },
      body: {
        en: "The team stores each conversation under its own thread ID. In LangGraph, short-term memory belongs to one thread only, so two users' histories stay apart.",
        bn: "টিম প্রতিটা কথোপকথন তার নিজের thread ID-তে সেভ করে। LangGraph-এ শর্ট-টার্ম মেমরি শুধু একটা thread-এর, তাই দুজন ব্যবহারকারীর ইতিহাস আলাদা থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Thread A and thread B", bn: "থ্রেড A আর থ্রেড B" } }],
    },
    {
      title: { en: "Break it: bad summary", bn: "ভাঙুন: খারাপ সারাংশ" },
      body: {
        en: "If the summary leaves out the order number, the fact is lost, just like a blind trim. Then the memory test fails at turn 40. The rule must keep the facts that matter.",
        bn: "সারাংশে অর্ডার নম্বর বাদ গেলে তথ্যটা হারায়, না দেখে ছাঁটাইয়ের মতোই। তখন পালা 40-এ মেমরি টেস্ট ব্যর্থ হয়। নিয়মে জরুরি তথ্য রাখতেই হবে।",
      },
      changed: [{ kind: "change", text: { en: "Summary skips order 4471", bn: "সারাংশে 4471 নেই" } }, { kind: "change", text: { en: "Memory test fails", bn: "মেমরি টেস্ট ব্যর্থ" } }],
    },
  ],
  learn: [
    { text: { en: "Why the app resends every turn", bn: "অ্যাপ কেন প্রতি পালা আবার পাঠায়" }, step: 1 },
    { text: { en: "How the context window fills", bn: "কনটেক্সট উইন্ডো কীভাবে ভরে" }, step: 2 },
    { text: { en: "What trim and summary change", bn: "trim আর সারাংশ কী বদলায়" }, step: 5 },
    { text: { en: "Why a thread ID matters", bn: "thread ID কেন জরুরি" }, step: 6 },
    { text: { en: "How a fact gets lost", bn: "কীভাবে একটা তথ্য হারায়" }, step: 7 },
  ],
  recap: {
    en: "Without trimming, every request grows until the window is almost full. With the last 20 messages plus a good summary, it levels off and keeps the order number. Token numbers are examples.",
    bn: "ছাঁটাই না করলে প্রতিটা অনুরোধ বাড়তে বাড়তে উইন্ডো প্রায় ভরে যায়। শেষ 20টা মেসেজ আর ভালো সারাংশ থাকলে তা থেমে যায়, আর অর্ডার নম্বর থাকে। টোকেন সংখ্যা উদাহরণ।",
  },
};

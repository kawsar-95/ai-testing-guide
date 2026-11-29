import type { VisualDef } from "./defs.ts";

/** The text of the Subagents visual. Token sizes are example numbers. */
export const DEF: VisualDef = {
  id: "subagents",
  title: { en: "A lead agent and its subagents", bn: "একটা লিড এজেন্ট আর তার সাবএজেন্ট" },
  promise: {
    en: "See how each subagent keeps its own context and returns only a summary, then slide the number of subagents and watch the total tokens rise.",
    bn: "দেখুন প্রতিটা সাবএজেন্ট কীভাবে নিজের কনটেক্সট রাখে আর শুধু সারাংশ ফেরত দেয়, তারপর সাবএজেন্টের সংখ্যা বদলে মোট টোকেন বাড়তে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Lead gets a task", bn: "লিড কাজ পায়" },
      body: {
        en: "The lead agent gets one big task. Its context holds the task, 3k tokens in this example. The token sizes here are example numbers.",
        bn: "লিড এজেন্ট একটা বড় কাজ পায়। তার কনটেক্সটে শুধু কাজটা আছে, এই উদাহরণে 3k টোকেন। এখানকার টোকেনের সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Lead context: the task", bn: "লিডের কনটেক্সট: কাজটা" } }],
    },
    {
      title: { en: "Split and hand off", bn: "ভাগ করে হস্তান্তর" },
      body: {
        en: "The lead splits the task and writes one prompt for each subagent: a goal and clear limits. A subagent sees only that prompt, unless it is a fork. Use the slider to pick 1 to 5.",
        bn: "লিড কাজটা ভাগ করে প্রতিটা সাবএজেন্টের জন্য একটা prompt লেখে: লক্ষ্য আর পরিষ্কার সীমা। ফর্ক না হলে সাবএজেন্ট শুধু ওই prompt দেখে। স্লাইডারে 1 থেকে 5 বাছুন।",
      },
      changed: [{ kind: "add", text: { en: "Subagents with a prompt each", bn: "প্রতিটার জন্য একটা prompt সহ সাবএজেন্ট" } }],
    },
    {
      title: { en: "Work in own context", bn: "নিজের কনটেক্সটে কাজ" },
      body: {
        en: "Each subagent works in its own context window and reads many files. All of that stays inside it: 20k tokens each in this example. The lead's bar does not move.",
        bn: "প্রতিটা সাবএজেন্ট নিজের context window-এ কাজ করে আর অনেক ফাইল পড়ে। সবটা তার ভেতরেই থাকে: এই উদাহরণে প্রতিটায় 20k টোকেন। লিডের বার নড়ে না।",
      },
      changed: [{ kind: "add", text: { en: "Own bar in each subagent", bn: "প্রতি সাবএজেন্টে নিজের বার" } }, { kind: "change", text: { en: "Total tokens grow", bn: "মোট টোকেন বাড়ে" } }],
    },
    {
      title: { en: "Only a summary returns", bn: "শুধু সারাংশ ফেরে" },
      body: {
        en: "Only each subagent's final message goes back, 1k tokens in this example. The tool calls and file reads stay with the subagent.",
        bn: "শুধু প্রতিটা সাবএজেন্টের শেষ message ফেরে, এই উদাহরণে 1k টোকেন। tool call আর ফাইল পড়া সাবএজেন্টের কাছেই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Short summaries come back", bn: "ছোট সারাংশ ফেরে" } }, { kind: "change", text: { en: "Lead context: task + summaries", bn: "লিডের কনটেক্সট: কাজ + সারাংশ" } }],
    },
    {
      title: { en: "Lead merges", bn: "লিড জোড়ে" },
      body: {
        en: "The lead merges the summaries into one answer. Its context is still small, because it holds only the task and the summaries. The parent may shorten a report, so details can get lost.",
        bn: "লিড সারাংশগুলো জুড়ে একটা উত্তর বানায়। তার কনটেক্সট এখনও ছোট, কারণ সেখানে শুধু কাজ আর সারাংশ আছে। parent রিপোর্ট সংক্ষেপ করতে পারে, তাই কিছু তথ্য হারাতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "One merged answer", bn: "একটা জোড়া উত্তর" } }],
    },
    {
      title: { en: "Compare: one agent", bn: "তুলনা: একক এজেন্ট" },
      body: {
        en: "One agent doing all the work keeps all of it in one context: the task plus every subagent's work. The lead with subagents holds a small part of that.",
        bn: "একটা এজেন্ট সব কাজ করলে সবটা একটাই কনটেক্সটে থাকে: কাজ আর প্রতিটা সাবএজেন্টের কাজ। সাবএজেন্টসহ লিডের কনটেক্সট তার ছোট একটা অংশ।",
      },
      changed: [{ kind: "add", text: { en: "Dashed bar: one agent's context", bn: "ড্যাশ বার: একক এজেন্টের কনটেক্সট" } }],
    },
    {
      title: { en: "The price: tokens", bn: "দাম: বেশি টোকেন" },
      body: {
        en: "Each subagent spends tokens of its own, so the total is higher than the lead's context. A vague task makes subagents repeat work. There is no fixed price per agent: these are example numbers.",
        bn: "প্রতিটা সাবএজেন্ট নিজের টোকেন খরচ করে, তাই মোট লিডের কনটেক্সটের চেয়ে বেশি। অস্পষ্ট কাজ হলে সাবএজেন্টরা একই কাজ আবার করে। প্রতি এজেন্টের নির্দিষ্ট দাম নেই: এগুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Total: lead + all subagents", bn: "মোট: লিড + সব সাবএজেন্ট" } }, { kind: "add", text: { en: "Risk: vague task repeats work", bn: "ঝুঁকি: অস্পষ্ট কাজে পুনরাবৃত্তি" } }],
    },
  ],
  learn: [
    { text: { en: "A subagent has its own context", bn: "সাবএজেন্টের নিজের কনটেক্সট আছে" }, step: 2 },
    { text: { en: "Only the final message returns", bn: "শুধু শেষ message ফেরে" }, step: 3 },
    { text: { en: "The lead's context stays small", bn: "লিডের কনটেক্সট ছোট থাকে" }, step: 4 },
    { text: { en: "More subagents cost more tokens", bn: "বেশি সাবএজেন্টে বেশি টোকেন" }, step: 6 },
  ],
  recap: {
    en: "Each subagent works in its own context and returns only a summary, so the lead's context stays small. But every subagent spends tokens, so the total is higher. The token sizes are example numbers.",
    bn: "প্রতিটা সাবএজেন্ট নিজের কনটেক্সটে কাজ করে আর শুধু সারাংশ ফেরত দেয়, তাই লিডের কনটেক্সট ছোট থাকে। কিন্তু প্রতিটা সাবএজেন্ট টোকেন খরচ করে, তাই মোট বেশি। টোকেনের সংখ্যাগুলো উদাহরণ।",
  },
};

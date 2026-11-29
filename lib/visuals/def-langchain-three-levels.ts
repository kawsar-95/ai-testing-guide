import type { VisualDef } from "./defs.ts";

/** The text of the LangChain three-levels visual. */
export const DEF: VisualDef = {
  id: "langchain-three-levels",
  title: { en: "Test steps, chain, then app", bn: "আগে step, তারপর chain, তারপর অ্যাপ টেস্ট" },
  promise: {
    en: "Break one step and see which level of test catches it.",
    bn: "একটা জায়গায় বাগ ঢুকিয়ে দেখুন কোন স্তরের টেস্ট সেটা ধরে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A chain of steps", bn: "step-এর একটা chain" },
      body: {
        en: "A chain is a fixed row of named steps: a retriever, a prompt, a model and a parser. Each step passes its output to the next. The step count here is an example.",
        bn: "chain হলো নাম দেওয়া step-এর একটা নির্দিষ্ট সারি: retriever, prompt, model আর parser। প্রতিটি step তার output পরেরটায় পাঠায়। step-এর সংখ্যা এখানে একটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Four steps in a row", bn: "সারিতে চারটা step" } }],
    },
    {
      title: { en: "Level 1: step tests", bn: "স্তর 1: step টেস্ট" },
      body: {
        en: "Each step is a function. Call it with a fixed input and check a fixed expectation. These tests are fast, free, and point straight at the bug.",
        bn: "প্রতিটি step একটা function। নির্দিষ্ট input দিয়ে ডাকুন আর নির্দিষ্ট প্রত্যাশিত মান যাচাই করুন। এই টেস্ট দ্রুত, বিনামূল্যে, আর বাগের দিকে সরাসরি আঙুল তোলে।",
      },
      changed: [{ kind: "add", text: { en: "One step test per step", bn: "প্রতি step-এ একটা টেস্ট" } }],
    },
    {
      title: { en: "Level 2: chain test", bn: "স্তর 2: chain টেস্ট" },
      body: {
        en: "Give the whole chain a known input and check the final output. A fake model returns a fixed answer, so this test is deterministic and makes no real model call.",
        bn: "পুরো chain-কে জানা input দিন আর শেষ output যাচাই করুন। fake model একটা নির্দিষ্ট উত্তর দেয়, তাই টেস্টটা deterministic আর আসল model কল হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Chain test with a fake model", bn: "fake model সহ chain টেস্ট" } }, { kind: "add", text: { en: "Model calls: 0", bn: "মডেল কল: 0" } }],
    },
    {
      title: { en: "Level 3: app test", bn: "স্তর 3: অ্যাপ টেস্ট" },
      body: {
        en: "The app test calls the real entry point, not the chain directly. It catches an argument in the wrong place and a missing setting.",
        bn: "অ্যাপ টেস্ট chain-কে সরাসরি নয়, আসল entry point ডাকে। এটা ভুল জায়গায় যাওয়া argument আর না থাকা সেটিং ধরে।",
      },
      changed: [{ kind: "add", text: { en: "App test through the entry point", bn: "entry point দিয়ে অ্যাপ টেস্ট" } }],
    },
    {
      title: { en: "Put a bug in", bn: "একটা বাগ ঢোকান" },
      body: {
        en: "Pick where the bug goes: inside a step, in the wiring between steps, or in the app call with the arguments swapped. The tests have not run yet.",
        bn: "বাগ কোথায় যাবে বেছে নিন: একটা step-এর ভেতরে, step-এর মাঝের wiring-এ, নাকি অ্যাপ কলে argument উল্টে গেছে। টেস্ট এখনো চলেনি।",
      },
      changed: [{ kind: "add", text: { en: "A bug, where you choose", bn: "আপনার বাছা জায়গায় বাগ" } }],
    },
    {
      title: { en: "Which level fails?", bn: "কোন স্তর ব্যর্থ?" },
      body: {
        en: "A step bug fails all three levels. A wiring bug passes every step test and fails the chain and app tests. An app call bug fails only the app test.",
        bn: "step-এর বাগে তিন স্তরই ব্যর্থ। wiring-এর বাগে সব step টেস্ট পাস করে, শুধু chain আর অ্যাপ টেস্ট ব্যর্থ। অ্যাপ কলের বাগে শুধু অ্যাপ টেস্ট ব্যর্থ।",
      },
      changed: [{ kind: "change", text: { en: "Failing levels turn red", bn: "ব্যর্থ স্তর লাল হয়" } }],
    },
    {
      title: { en: "Read the trace", bn: "ট্রেস পড়ুন" },
      body: {
        en: "A LangSmith trace holds one run for each unit of work. Walk the runs in order: the first run whose output is wrong is the culprit.",
        bn: "LangSmith trace-এ কাজের প্রতিটি এককের জন্য একটা run থাকে। run গুলো ক্রমে দেখুন: যে run-এর output প্রথম ভুল, সেটাই দোষী।",
      },
      changed: [{ kind: "add", text: { en: "Trace: one run per step", bn: "ট্রেস: প্রতি step-এ একটা run" } }, { kind: "add", text: { en: "First bad run marked", bn: "প্রথম ভুল run চিহ্নিত" } }],
    },
  ],
  learn: [
    { text: { en: "What each of the three test levels checks", bn: "তিনটা টেস্ট স্তর কোনটা কী যাচাই করে" }, step: 3 },
    { text: { en: "Why a fake model keeps the fast suite deterministic", bn: "fake model কেন দ্রুত suite-কে deterministic রাখে" }, step: 2 },
    { text: { en: "Which level catches which kind of bug", bn: "কোন স্তর কোন ধরনের বাগ ধরে" }, step: 5 },
    { text: { en: "How a trace points at the first bad run", bn: "ট্রেস কীভাবে প্রথম ভুল run দেখায়" }, step: 6 },
  ],
  recap: {
    en: "A step bug fails all three levels, a wiring bug fails the chain and app tests, and an app call bug fails only the app test. The trace shows the first bad run. The step count is an example.",
    bn: "step-এর বাগে তিন স্তরই ব্যর্থ, wiring-এর বাগে chain আর অ্যাপ টেস্ট ব্যর্থ, আর অ্যাপ কলের বাগে শুধু অ্যাপ টেস্ট ব্যর্থ। ট্রেস প্রথম ভুল run দেখায়। step-এর সংখ্যা একটা উদাহরণ।",
  },
};

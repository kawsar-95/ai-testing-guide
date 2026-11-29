import type { VisualDef } from "./defs.ts";

/** The text of the AI agents visual. */
export const DEF: VisualDef = {
  id: "ai-engineering-ai-agents",
  title: { en: "The agent loop with one tool call", bn: "একটা টুল কল সহ এজেন্ট লুপ" },
  promise: {
    en: "Follow one tool round trip until the model stops, then give it a task that cannot be done.",
    bn: "একটা টুল রাউন্ড ট্রিপ মডেল থামা পর্যন্ত অনুসরণ করুন, তারপর এমন একটা কাজ দিন যা করা সম্ভব নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Send task and tools", bn: "কাজ আর টুল পাঠান" },
      body: {
        en: "The app sends the task and the tool descriptions to the model. The history holds 1 message: the task.",
        bn: "অ্যাপ কাজটা আর টুলের বর্ণনা মডেলকে পাঠায়। হিস্ট্রিতে ১টা মেসেজ আছে: কাজটা।",
      },
      changed: [{ kind: "add", text: { en: "History: 1 message", bn: "হিস্ট্রি: 1টা মেসেজ" } }],
    },
    {
      title: { en: "Model asks for a tool", bn: "মডেল টুল চায়" },
      body: {
        en: "The model reads the tool descriptions and decides to call a tool. The response has stop_reason \"tool_use\" and a tool_use block.",
        bn: "মডেল টুলের বর্ণনা পড়ে একটা টুল কল করার সিদ্ধান্ত নেয়। রেসপন্সে থাকে stop_reason \"tool_use\" আর একটা tool_use ব্লক।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: tool_use", bn: "থামার কারণ: tool_use" } }, { kind: "change", text: { en: "History: 2 messages", bn: "হিস্ট্রি: 2টা মেসেজ" } }],
    },
    {
      title: { en: "App runs the tool", bn: "অ্যাপ টুল চালায়" },
      body: {
        en: "Your code runs run_tests. This is a client tool: it runs in your application, not inside the model.",
        bn: "আপনার কোড run_tests চালায়। এটা একটা client tool: এটা আপনার অ্যাপ্লিকেশনে চলে, মডেলের ভেতরে নয়।",
      },
      changed: [{ kind: "add", text: { en: "run_tests runs in your app", bn: "run_tests আপনার অ্যাপে চলে" } }],
    },
    {
      title: { en: "Send tool_result back", bn: "tool_result ফেরত পাঠান" },
      body: {
        en: "The next request carries the model's tool_use block and a tool_result block. The history now holds 3 messages, so 1 + 2 x 1. One round trip is done.",
        bn: "পরের রিকুয়েস্টে মডেলের tool_use ব্লক আর একটা tool_result ব্লক যায়। হিস্ট্রিতে এখন ৩টা মেসেজ, অর্থাৎ 1 + 2 x 1। একটা রাউন্ড ট্রিপ শেষ।",
      },
      changed: [{ kind: "add", text: { en: "tool_result sent", bn: "tool_result পাঠানো হলো" } }, { kind: "change", text: { en: "Turns: 1, history: 3", bn: "টার্ন: 1, হিস্ট্রি: 3" } }],
    },
    {
      title: { en: "Model reads the result", bn: "মডেল ফল পড়ে" },
      body: {
        en: "The result is the model's ground truth from the environment. If the task can be done, it answers with stop_reason \"end_turn\". Use the switch: if it cannot be done, it calls the tool again.",
        bn: "ফলটা পরিবেশ থেকে মডেলের ground truth। কাজ করা গেলে সে stop_reason \"end_turn\" দিয়ে উত্তর দেয়। সুইচ দিয়ে দেখুন: কাজ করা সম্ভব না হলে সে আবার টুল কল করে।",
      },
      changed: [{ kind: "add", text: { en: "The model reads the ground truth", bn: "মডেল ground truth পড়ে" } }, { kind: "change", text: { en: "end_turn, or tool_use again", bn: "end_turn, নয়তো আবার tool_use" } }],
    },
    {
      title: { en: "Stop rule ends it", bn: "থামার নিয়ম থামায়" },
      body: {
        en: "A doable task ends at end_turn. A task that cannot be done keeps looping until the stop rule stops it: a maximum of 15 steps, as in the page's example. Turns and history use example numbers.",
        bn: "করা-যায় এমন কাজ end_turn-এ শেষ হয়। করা-যায় না এমন কাজ লুপে ঘুরতে থাকে, যতক্ষণ না থামার নিয়ম থামায়: সর্বোচ্চ ১৫টা ধাপ, পেজের উদাহরণের মতো। টার্ন আর হিস্ট্রির সংখ্যাগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Stop rule: maximum 15 steps", bn: "থামার নিয়ম: সর্বোচ্চ 15 ধাপ" } }, { kind: "change", text: { en: "Cannot be done: 31 messages", bn: "করা না গেলে: 31টা মেসেজ" } }],
    },
  ],
  learn: [
    { text: { en: "How one tool round trip works", bn: "একটা টুল রাউন্ড ট্রিপ কীভাবে চলে" }, step: 3 },
    { text: { en: "What stop_reason tells your code", bn: "stop_reason আপনার কোডকে কী জানায়" }, step: 1 },
    { text: { en: "Why a client tool runs in your app", bn: "client tool কেন আপনার অ্যাপে চলে" }, step: 2 },
    { text: { en: "Why an agent needs a stop rule", bn: "এজেন্টের কেন থামার নিয়ম দরকার" }, step: 5 },
  ],
  recap: {
    en: "The loop ends at end_turn, or the stop rule ends it. Each tool round trip adds 2 messages. Without a stop rule, a task that cannot be done would loop on. The turn counts are example numbers.",
    bn: "লুপ end_turn-এ শেষ হয়, নয়তো থামার নিয়ম শেষ করে। প্রতিটা টুল রাউন্ড ট্রিপে ২টা করে মেসেজ বাড়ে। থামার নিয়ম না থাকলে করা-যায়-না এমন কাজ ঘুরতেই থাকত। টার্নের সংখ্যাগুলো নমুনা।",
  },
};

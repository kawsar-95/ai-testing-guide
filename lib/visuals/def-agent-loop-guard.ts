import type { VisualDef } from "./defs.ts";

/** The text of the agent-loop-guard visual. The limit, the price and the step counts are example numbers. */
export const DEF: VisualDef = {
  id: "agent-loop-guard",
  title: { en: "An agent loop is a bill", bn: "এজেন্টের লুপ মানে বিল" },
  promise: {
    en: "Let an agent search and find nothing. Move the recursion limit and watch the model calls and the cost.",
    bn: "একটা এজেন্টকে খুঁজতে দিন, সে কিছু পাবে না। রিকার্শন সীমা সরান আর মডেল কল ও খরচ দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The agent picks a tool", bn: "এজেন্ট একটা টুল বাছে" },
      body: {
        en: "An agent decides, acts, and decides again. The model node picks the search tool. That is one model call and one step of the graph. The numbers here are examples.",
        bn: "এজেন্ট সিদ্ধান্ত নেয়, কাজ করে, আবার সিদ্ধান্ত নেয়। মডেল node search টুল বাছে। এটা একটা মডেল কল আর graph-এর একটা ধাপ। এখানকার সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Agent node picks search", bn: "এজেন্ট node বাছে search" } }, { kind: "add", text: { en: "Model calls: 1", bn: "মডেল কল: 1" } }],
    },
    {
      title: { en: "The tool returns empty", bn: "টুল খালি ফেরত দেয়" },
      body: {
        en: "The tool runs, finds nothing, and returns an empty result. A test needs a fake tool that always returns an empty result, because that is the input that makes an agent loop.",
        bn: "টুল চলে, কিছু পায় না, আর খালি ফলাফল ফেরত দেয়। টেস্টে এমন একটা fake টুল লাগে যা সবসময় খালি ফেরত দেয়, কারণ এই input-ই এজেন্টকে লুপ করায়।",
      },
      changed: [{ kind: "add", text: { en: "Tool result: empty", bn: "টুলের ফলাফল: খালি" } }, { kind: "change", text: { en: "Tool calls: 1", bn: "টুল কল: 1" } }],
    },
    {
      title: { en: "The router sends it back", bn: "রাউটার ফেরত পাঠায়" },
      body: {
        en: "A plain function, route_after_tools, picks the next node from the state. In this agent the graph goes back to the model after each tool call, so the answer is the model node again.",
        bn: "route_after_tools নামের একটা সাধারণ function state দেখে পরের node বাছে। এই এজেন্টে প্রতিটি টুল কলের পর graph মডেলে ফেরে, তাই উত্তর আবার মডেল node।",
      },
      changed: [{ kind: "add", text: { en: "Edge back to the model", bn: "মডেলে ফেরার edge" } }],
    },
    {
      title: { en: "The agent tries again", bn: "এজেন্ট আবার চেষ্টা করে" },
      body: {
        en: "The model sees nothing useful, so it searches again, and the tool returns empty again. Each lap adds two steps: one model call and one tool call. The cost grows with every lap.",
        bn: "মডেল কাজের কিছু দেখে না, তাই আবার খোঁজে, আর টুল আবার খালি ফেরত দেয়। প্রতিটি পাকে দুটো ধাপ বাড়ে: একটা মডেল কল আর একটা টুল কল। প্রতি পাকে খরচ বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Model calls: 2, tool calls: 2", bn: "মডেল কল: 2, টুল কল: 2" } }, { kind: "change", text: { en: "Cost grows each lap", bn: "প্রতি পাকে খরচ বাড়ে" } }],
    },
    {
      title: { en: "The recursion limit stops it", bn: "রিকার্শন সীমা থামায়" },
      body: {
        en: "The recursion limit is the maximum number of steps the graph takes before it gives up. At the limit, invoke() raises GraphRecursionError. Use the slider: a lower limit means fewer calls and a smaller bill.",
        bn: "রিকার্শন সীমা হলো হাল ছাড়ার আগে graph সর্বোচ্চ কত ধাপ নেবে। সীমায় পৌঁছালে invoke() GraphRecursionError তোলে। স্লাইডার সরান: কম সীমা মানে কম কল আর ছোট বিল।",
      },
      changed: [{ kind: "add", text: { en: "Stop sign at the limit", bn: "সীমায় থামার চিহ্ন" } }, { kind: "change", text: { en: "Calls and cost follow the slider", bn: "কল ও খরচ স্লাইডার মানে" } }],
    },
    {
      title: { en: "Recovery from a tool error", bn: "টুলের ত্রুটি থেকে সামলানো" },
      body: {
        en: "A different case: the tool raises an error. The router sends the run to the recovery path, and the agent tells the user it was unable to do it. The run ends in 3 steps, with no loop.",
        bn: "অন্য ঘটনা: টুল error তোলে। রাউটার run-কে recovery path-এ পাঠায়, আর এজেন্ট ব্যবহারকারীকে জানায় যে সে পারেনি। run তিন ধাপে শেষ হয়, লুপ ছাড়াই।",
      },
      changed: [{ kind: "add", text: { en: "Tool error, handled", bn: "টুলের error, সামলানো" } }, { kind: "change", text: { en: "Run ends in 3 steps", bn: "run শেষ 3 ধাপে" } }],
    },
    {
      title: { en: "Break it: no limit", bn: "ভাঙুন: সীমা নেই" },
      body: {
        en: "Take the limit away. The tool still returns empty, so nothing ends the loop. Model calls, tool calls and cost keep climbing. That is the bill. Assert the number of model calls in a test.",
        bn: "সীমা সরিয়ে নিন। টুল তবুও খালি ফেরত দেয়, তাই লুপ থামানোর কিছু নেই। মডেল কল, টুল কল ও খরচ বাড়তেই থাকে। এটাই বিল। টেস্টে মডেল কলের সংখ্যা assert করুন।",
      },
      changed: [{ kind: "change", text: { en: "Limit removed", bn: "সীমা সরানো" } }, { kind: "change", text: { en: "Calls and cost keep climbing", bn: "কল ও খরচ বাড়তেই থাকে" } }],
    },
  ],
  learn: [
    { text: { en: "Why an empty tool result makes an agent loop", bn: "খালি টুল ফলাফলে এজেন্ট কেন লুপ করে" }, step: 3 },
    { text: { en: "What the recursion limit does", bn: "রিকার্শন সীমা কী করে" }, step: 4 },
    { text: { en: "Why a loop is a billing incident", bn: "লুপ কেন বিলের ঘটনা" }, step: 3 },
    { text: { en: "How a tool error is handled, not looped", bn: "টুলের error কীভাবে সামলানো হয়" }, step: 5 },
    { text: { en: "Why a test counts model calls", bn: "টেস্ট কেন মডেল কল গোনে" }, step: 6 },
  ],
  recap: {
    en: "An agent that gets an empty result can loop until the recursion limit, and every lap is paid for. Set the limit in the test and assert the model calls. The limit, price and counts here are examples.",
    bn: "খালি ফলাফল পেলে এজেন্ট রিকার্শন সীমা পর্যন্ত লুপ করতে পারে, আর প্রতিটি পাকের দাম দিতে হয়। টেস্টে সীমা সেট করুন আর মডেল কল assert করুন। এখানকার সীমা, দাম ও সংখ্যা উদাহরণ।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the "act with tools" visual. The tools and the HTTP 500 come from the page's invented example; run times are example numbers. */
export const DEF: VisualDef = {
  id: "ai-agents-act-with-tools",
  title: { en: "The model asks, the harness acts", bn: "মডেল চায়, হার্নেস কাজ করে" },
  promise: {
    en: "See a tool call travel out, run, and return as a tool_result, including two calls at once and one that fails.",
    bn: "একটা টুল কল বেরিয়ে যেতে, চলতে আর tool_result হয়ে ফিরতে দেখুন, একসঙ্গে দুটো কল আর একটা ব্যর্থ কলসহ।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Tool list sent", bn: "টুলের তালিকা পাঠানো" },
      body: {
        en: "The harness gives the model a list of tools. Each has a name, a description, and an input_schema. This invented example has three: get_ci_log, query_bugs, and web_search.",
        bn: "হার্নেস মডেলকে টুলের একটা তালিকা দেয়। প্রতিটার একটা name, description আর input_schema থাকে। এই বানানো উদাহরণে তিনটা: get_ci_log, query_bugs আর web_search।",
      },
      changed: [{ kind: "add", text: { en: "Three tool definitions sent", bn: "তিনটা টুল ডেফিনিশন পাঠানো" } }],
    },
    {
      title: { en: "Model returns tool_use", bn: "মডেল দেয় tool_use" },
      body: {
        en: "The model does not run the tool. It stops with stop_reason tool_use and one tool_use block: an id, the tool name, and the input.",
        bn: "মডেল নিজে টুল চালায় না। সে stop_reason tool_use আর একটা tool_use ব্লক দিয়ে থামে: একটা id, টুলের name আর input।",
      },
      changed: [{ kind: "add", text: { en: "A tool_use block, id toolu_01", bn: "tool_use ব্লক, id toolu_01" } }],
    },
    {
      title: { en: "Harness runs the tool", bn: "হার্নেস টুল চালায়" },
      body: {
        en: "The harness, not the model, runs get_ci_log. It is a client tool, so it runs in your application.",
        bn: "মডেল নয়, হার্নেস get_ci_log চালায়। এটা একটা ক্লায়েন্ট টুল, তাই আপনার অ্যাপ্লিকেশনেই চলে।",
      },
      changed: [{ kind: "add", text: { en: "get_ci_log runs in the app", bn: "get_ci_log অ্যাপে চলে" } }],
    },
    {
      title: { en: "tool_result goes back", bn: "tool_result ফিরে যায়" },
      body: {
        en: "The harness sends a tool_result that holds the tool_use_id and the content. The model reads it and decides the next step.",
        bn: "হার্নেস একটা tool_result পাঠায়, তাতে tool_use_id আর content থাকে। মডেল সেটা পড়ে আর পরের ধাপ ঠিক করে।",
      },
      changed: [{ kind: "add", text: { en: "tool_result with tool_use_id", bn: "tool_use_id সহ tool_result" } }],
    },
    {
      title: { en: "Two calls at once", bn: "একসঙ্গে দুটো কল" },
      body: {
        en: "One response can hold several tool_use blocks. Now the model asks for get_ci_log and query_bugs. Each tool_use needs its own tool_result.",
        bn: "একটা response-এ কয়েকটা tool_use ব্লক থাকতে পারে। এবার মডেল get_ci_log আর query_bugs চায়। প্রতিটা tool_use-এর নিজের একটা tool_result লাগে।",
      },
      changed: [{ kind: "change", text: { en: "2 tool_use, 2 results needed", bn: "২টা tool_use, ২টা ফলাফল দরকার" } }],
    },
    {
      title: { en: "Together or in order", bn: "একসঙ্গে বা ক্রমে" },
      body: {
        en: "Read-only tools can run together. Tools that change state run one after another. Use the switch. The times are example numbers: 400 ms and 300 ms.",
        bn: "শুধু পড়ে এমন টুল একসঙ্গে চলতে পারে। যে টুল কিছু বদলায়, সেগুলো একটার পর একটা চলে। সুইচ দিয়ে দেখুন। সময়গুলো উদাহরণ সংখ্যা: 400 ms আর 300 ms।",
      },
      changed: [{ kind: "add", text: { en: "Run mode follows the switch", bn: "চালানোর ধরন সুইচ মানে" } }, { kind: "add", text: { en: "Both results sent together", bn: "দুটো ফলাফল একসঙ্গে পাঠানো" } }],
    },
    {
      title: { en: "A tool fails", bn: "একটা টুল ব্যর্থ হয়" },
      body: {
        en: "get_ci_log gets an HTTP 500. The harness does not crash. It returns a tool_result with is_error: true, and the model reads it like any result.",
        bn: "get_ci_log একটা HTTP 500 পায়। হার্নেস crash করে না। সে is_error: true সহ একটা tool_result ফেরত দেয়, আর মডেল সেটা অন্য ফলাফলের মতোই পড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Failure returned as is_error: true", bn: "ব্যর্থতা is_error: true হয়ে ফেরে" } }],
    },
    {
      title: { en: "A result is missing", bn: "একটা ফলাফল নেই" },
      body: {
        en: "Each tool_use needs a tool_result, also a call you skipped. Here only 1 of 2 results is sent. A skipped call still gets a result, with is_error: true.",
        bn: "প্রতিটা tool_use-এর একটা tool_result লাগে, যে কল আপনি চালাননি তারও। এখানে ২টার মধ্যে ১টা ফলাফল গেছে। না চালানো কলও is_error: true সহ একটা ফলাফল পায়।",
      },
      changed: [{ kind: "change", text: { en: "Results sent: 1 of 2", bn: "পাঠানো ফলাফল: ২টার মধ্যে ১টা" } }],
    },
  ],
  learn: [
    { text: { en: "Who runs the tool: the harness", bn: "টুল কে চালায়: হার্নেস" }, step: 2 },
    { text: { en: "How a tool_result matches a tool_use", bn: "tool_result কীভাবে tool_use-এর সঙ্গে মেলে" }, step: 3 },
    { text: { en: "Read-only tools may run together", bn: "শুধু পড়ে এমন টুল একসঙ্গে চলতে পারে" }, step: 5 },
    { text: { en: "A failed tool returns is_error: true", bn: "ব্যর্থ টুল is_error: true ফেরত দেয়" }, step: 6 },
    { text: { en: "Every tool_use needs a tool_result", bn: "প্রতিটা tool_use-এর একটা tool_result লাগে" }, step: 7 },
  ],
  recap: {
    en: "The model asks and the harness acts. A failed tool does not crash the loop: it returns as a result. Every tool_use needs a matching tool_result.",
    bn: "মডেল চায়, হার্নেস কাজ করে। ব্যর্থ টুল loop crash করে না: সে একটা ফলাফল হয়ে ফেরে। প্রতিটা tool_use-এর সঙ্গে মেলানো একটা tool_result লাগে।",
  },
};

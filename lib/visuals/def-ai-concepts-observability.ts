import type { VisualDef } from "./defs.ts";

/** The text of the observability visual. Times are the page's example numbers. */
export const DEF: VisualDef = {
  id: "ai-concepts-observability",
  title: { en: "Reading an agent trace", bn: "একটা এজেন্ট trace পড়া" },
  promise: { en: "Open one trace and find which step went wrong. Switch to the final answer only and see what you lose.", bn: "একটা trace খুলে দেখুন কোন ধাপ ভুল হয়েছে। শুধু শেষ উত্তর দেখুন আর দেখুন কী হারায়।" },
  minutes: 2,
  steps: [
    {
      title: { en: "Start an agent run", bn: "এজেন্ট run শুরু" },
      body: {
        en: "The test-fixer agent gets a job. The trace opens one root span, invoke_agent. All later steps become its children. Times here are example numbers.",
        bn: "test-fixer এজেন্ট একটা কাজ পায়। trace একটা root span, invoke_agent, খোলে। পরের সব ধাপ এর child হয়। এখানকার সময়গুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Root span: invoke_agent", bn: "Root span: invoke_agent (শুরু)" } }],
    },
    {
      title: { en: "First model call", bn: "প্রথম model call" },
      body: {
        en: "The model plans. This is a chat span. It took 3 s in the example. A span can also record input and output tokens.",
        bn: "model পরিকল্পনা করে। এটা একটা chat span। উদাহরণে এতে ৩ s লেগেছে। span-এ input আর output token-ও লেখা থাকতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Span: chat, 3 s", bn: "span: chat, 3 s · মডেল" } }],
    },
    {
      title: { en: "Tool call: read_file", bn: "টুল কল: read_file" },
      body: {
        en: "The agent reads the test file. This is an execute_tool span with the tool name. It took 0.1 s.",
        bn: "এজেন্ট টেস্ট ফাইলটা পড়ে। এটা tool-এর নামসহ একটা execute_tool span। এতে 0.1 s লেগেছে।",
      },
      changed: [{ kind: "add", text: { en: "Span: read_file, 0.1 s", bn: "span: read_file · টুল" } }],
    },
    {
      title: { en: "Model reads result", bn: "model ফলাফল পড়ে" },
      body: {
        en: "A second model call reads the file. The spans appear in order, each with its own duration. This chat span took 4 s.",
        bn: "দ্বিতীয় model call ফাইলটা পড়ে। span-গুলো ক্রম অনুযায়ী আসে, প্রতিটার নিজের সময় সহ। এই chat span-এ 4 s লেগেছে।",
      },
      changed: [{ kind: "add", text: { en: "Span: chat, 4 s", bn: "span: chat, 4 s · মডেল" } }],
    },
    {
      title: { en: "Tool call: edit_file", bn: "টুল কল: edit_file" },
      body: {
        en: "The agent fixes the locator with edit_file. The edit happened, and the trace proves it. It took 0.1 s.",
        bn: "এজেন্ট edit_file দিয়ে locator ঠিক করে। এডিট হয়েছে, আর trace তার প্রমাণ দেয়। এতে 0.1 s লেগেছে।",
      },
      changed: [{ kind: "add", text: { en: "Span: edit_file, 0.1 s", bn: "span: edit_file · এডিট" } }],
    },
    {
      title: { en: "Spot the slow span", bn: "ধীর span খুঁজুন" },
      body: {
        en: "The run_tests span took 30 s and ended with error.type=timeout. The test run was an error, not a pass. The root span took 41 s in total.",
        bn: "run_tests span-এ 30 s লেগেছে আর error.type=timeout নিয়ে শেষ হয়েছে। টেস্ট রান pass না, error। root span-এ মোট 41 s লেগেছে।",
      },
      changed: [{ kind: "add", text: { en: "Span: run_tests, 30 s", bn: "span: run_tests, 30 s · ধীর" } }, { kind: "change", text: { en: "Error: timeout", bn: "error: timeout · ব্যর্থ" } }],
    },
    {
      title: { en: "Find the cause", bn: "কারণ খুঁজুন" },
      body: {
        en: "No chat span follows the failed run_tests span. The agent said “fixed” without reading the test result. The bug is in the agent loop, not in the locator. Try final answer only.",
        bn: "ব্যর্থ run_tests span-এর পরে কোনো chat span নেই। এজেন্ট টেস্টের ফলাফল না পড়েই “fixed” বলেছে। bug এজেন্টের loop-এ, locator-এ না। শুধু শেষ উত্তর দিয়েও দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "No model call after the error", bn: "error-এর পরে model call নেই" } }],
    },
  ],
  learn: [
    { text: { en: "What a span is", bn: "span কী" }, step: 0 },
    { text: { en: "Why each model call and tool call is a span", bn: "প্রতিটা model call ও tool call কেন আলাদা span" }, step: 4 },
    { text: { en: "How error.type marks a failed step", bn: "error.type কীভাবে ব্যর্থ ধাপ চিহ্নিত করে" }, step: 5 },
    { text: { en: "Why the final answer alone is not enough", bn: "শুধু শেষ উত্তর কেন যথেষ্ট না" }, step: 6 },
  ],
  recap: { en: "An agent run is a tree of spans. The failed tool span and the missing model call after it show the cause. With only the final answer you see none of this. The times are example numbers.", bn: "এজেন্ট run হলো span-এর একটা ট্রি। ব্যর্থ tool span আর তার পরে না-থাকা model call কারণ দেখায়। শুধু শেষ উত্তরে এর কিছুই দেখা যায় না। সময়গুলো উদাহরণ সংখ্যা।" },
};

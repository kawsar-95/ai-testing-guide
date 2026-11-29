import type { VisualDef } from "./defs.ts";

/** The text of the "Workflow or agent?" visual. The fix-fails run is an example, not from the page. */
export const DEF: VisualDef = {
  id: "ai-agents-agent-basics",
  title: { en: "Workflow or agent?", bn: "Workflow না agent?" },
  promise: {
    en: "Run the same bug task as a fixed script and as an agent, and see who picks the next step.",
    bn: "একই বাগের কাজ একটা নির্দিষ্ট script হিসেবে আর একটা agent হিসেবে চালান, আর দেখুন পরের ধাপ কে বাছে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One task, two designs", bn: "একটা কাজ, দুই নকশা" },
      body: {
        en: "A tester asks: find why the checkout test fails, and fix it. We run this invented task two ways: as a workflow and as an agent.",
        bn: "একজন tester বলেন: checkout টেস্ট কেন fail করছে খুঁজে বের করো, আর ঠিক করো। এই বানানো কাজটা দুভাবে চলে: workflow আর agent হিসেবে।",
      },
      changed: [{ kind: "add", text: { en: "Task: checkout test", bn: "কাজ: checkout টেস্ট" } }, { kind: "add", text: { en: "Two lanes: script and agent", bn: "দুই লেন: script আর agent" } }],
    },
    {
      title: { en: "Workflow: fixed path", bn: "Workflow: নির্দিষ্ট পথ" },
      body: {
        en: "In a workflow, your code sets the path. The script runs the tests, sends the error log to the model, and prints the answer. Always the same 3 steps.",
        bn: "Workflow-এ আপনার কোড পথ ঠিক করে। Script টেস্ট চালায়, error log model-কে পাঠায়, আর উত্তর print করে। সবসময় একই 3টা ধাপ।",
      },
      changed: [{ kind: "add", text: { en: "Path set by code", bn: "পথ ঠিক করে কোড" } }, { kind: "add", text: { en: "3 steps, always", bn: "সবসময় 3টা ধাপ" } }],
    },
    {
      title: { en: "Script cannot add a step", bn: "Script নতুন ধাপ পারে না" },
      body: {
        en: "The script cannot open a second file or run the tests again, because nobody wrote that step. Whatever the log says, the path stays the same.",
        bn: "Script দ্বিতীয় কোনো file খুলতে বা আবার টেস্ট চালাতে পারে না, কারণ কেউ সেই ধাপ লেখেনি। log যা-ই বলুক, পথ একই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "No second file, no re-run", bn: "দ্বিতীয় file নেই, re-run নেই" } }],
    },
    {
      title: { en: "Agent: model picks steps", bn: "Agent: model ধাপ বাছে" },
      body: {
        en: "As an agent, the harness gives the model the prompt, the tools, and CLAUDE.md. The model chooses its first step: run the tests with Bash. It sees 1 failure. Use the switch to try a second run.",
        bn: "Agent হিসেবে harness model-কে prompt, tool আর CLAUDE.md দেয়। Model প্রথম ধাপ বাছে: Bash দিয়ে টেস্ট চালানো। সে 1টা failure দেখে। সুইচ দিয়ে আরেকটা run দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Harness + model", bn: "হার্নেস + মডেল" } }, { kind: "add", text: { en: "Tool call: Bash", bn: "টুল কল: Bash" } }],
    },
    {
      title: { en: "Result shapes next step", bn: "ফলাফল পরের ধাপ ঠিক করে" },
      body: {
        en: "Each tool result informs the next decision: read the code, fix it, check the fix. After 4 tool calls the result decides what comes next. The fix-fails run uses example numbers.",
        bn: "প্রতিটা tool-এর ফলাফল পরের সিদ্ধান্তে সাহায্য করে: কোড পড়া, ঠিক করা, যাচাই করা। 4টা tool call-এর পর ফলাফল ঠিক করে এরপর কী। ফিক্স-ব্যর্থ run-এর সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "Next step from the result", bn: "ফলাফল থেকে পরের ধাপ" } }, { kind: "add", text: { en: "Steps nobody wrote", bn: "যে ধাপ কেউ লেখেনি" } }],
    },
    {
      title: { en: "Run ends: no tool call", bn: "Run শেষ: tool call নেই" },
      body: {
        en: "The model answers with a report and no tool call. That ends the loop. The workflow had 3 fixed steps. The agent took as many tool calls as the results needed.",
        bn: "Model একটা রিপোর্ট দেয়, কোনো tool call ছাড়া। এতে loop শেষ হয়। Workflow-এ ছিল 3টা নির্দিষ্ট ধাপ। Agent ফলাফল অনুযায়ী যত tool call লাগে তত নিয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Final output: no tool call", bn: "চূড়ান্ত output: tool call নেই" } }, { kind: "change", text: { en: "Loop ends", bn: "Loop শেষ" } }],
    },
    {
      title: { en: "Tester presses Esc", bn: "Tester Esc চাপেন" },
      body: {
        en: "The agent starts to edit the wrong file. The tester presses Esc. Claude stops at once, and the running tool call is canceled.",
        bn: "Agent ভুল file edit করা শুরু করে। Tester Esc চাপেন। Claude সঙ্গে সঙ্গে থেমে যায়, আর চলমান tool call বাতিল হয়।",
      },
      changed: [{ kind: "add", text: { en: "Esc: a human stop", bn: "Esc: মানুষের থামানো" } }, { kind: "change", text: { en: "Edit call canceled", bn: "Edit call বাতিল" } }],
    },
    {
      title: { en: "Check: no max_turns set", bn: "পরীক্ষা: max_turns নেই" },
      body: {
        en: "The harness sets the limits. In the Agent SDK, max_turns has no limit by default. A task that cannot finish never stops by itself. A tester must check that a limit exists.",
        bn: "সীমা ঠিক করে harness। Agent SDK-তে ডিফল্টভাবে max_turns-এর কোনো সীমা নেই। যে কাজ শেষ হয় না, তা নিজে থেকে থামে না। Tester-কে দেখতে হবে সীমা আছে কি না।",
      },
      changed: [{ kind: "add", text: { en: "max_turns: no limit", bn: "max_turns: সীমা নেই" } }],
    },
  ],
  learn: [
    { text: { en: "Who sets the path: code or model", bn: "পথ কে ঠিক করে: কোড না model" }, step: 1 },
    { text: { en: "Why a script cannot add a step", bn: "Script কেন নতুন ধাপ যোগ করতে পারে না" }, step: 2 },
    { text: { en: "How a tool result shapes the next step", bn: "tool-এর ফলাফল কীভাবে পরের ধাপ ঠিক করে" }, step: 4 },
    { text: { en: "How an agent run ends", bn: "Agent-এর run কীভাবে শেষ হয়" }, step: 5 },
    { text: { en: "Why a tester checks Esc and max_turns", bn: "Tester কেন Esc আর max_turns যাচাই করে" }, step: 7 },
  ],
  recap: {
    en: "In a workflow, code sets the path: 3 fixed steps. In an agent, the model picks each step from the last result, and only the harness limits or a human stop can end a run that never answers.",
    bn: "Workflow-এ কোড পথ ঠিক করে: 3টা নির্দিষ্ট ধাপ। Agent-এ model আগের ফলাফল দেখে প্রতিটা ধাপ বাছে, আর যে run কখনো উত্তর দেয় না তাকে থামাতে পারে শুধু harness-এর সীমা বা মানুষ।",
  },
};

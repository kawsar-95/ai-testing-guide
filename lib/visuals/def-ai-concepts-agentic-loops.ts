import type { VisualDef } from "./defs.ts";

/** The text of the agentic-loops visual. */
export const DEF: VisualDef = {
  id: "ai-concepts-agentic-loops",
  title: { en: "Gather, act, verify, repeat", bn: "সংগ্রহ, কাজ, যাচাই, আবার" },
  promise: {
    en: "Fix failing login tests and watch the loop turn, with limits and a Stop hook around it.",
    bn: "login টেস্ট ঠিক করুন আর দেখুন loop কীভাবে ঘোরে, সঙ্গে সীমা আর একটা Stop hook।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Prompt and tools arrive", bn: "প্রম্পট আর tool আসে" },
      body: {
        en: "A team asks: fix the failing tests in the login module. Claude gets the prompt, the system prompt, the tool definitions, and the history. This example is invented.",
        bn: "টিম বলে: login module-এর fail করা টেস্ট ঠিক করো। Claude প্রম্পট, system prompt, tool-এর সংজ্ঞা আর history পায়। উদাহরণটা বানানো।",
      },
      changed: [{ kind: "add", text: { en: "Task, tools, CI limits", bn: "কাজ, tool, CI সীমা" } }],
    },
    {
      title: { en: "Gather context", bn: "context সংগ্রহ" },
      body: {
        en: "Turn 1 runs the tests and finds 3 failures. Turn 2 reads the source files and finds the cause. Each tool result feeds the next turn.",
        bn: "টার্ন 1 টেস্ট চালায় আর 3টা ব্যর্থতা পায়। টার্ন 2 source file পড়ে কারণ খুঁজে পায়। প্রতিটা tool result পরের টার্নে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Turns 1-2: 3 tests fail", bn: "টার্ন 1-2: 3টা টেস্ট ব্যর্থ" } }],
    },
    {
      title: { en: "Take action", bn: "action নেওয়া" },
      body: {
        en: "Turn 3 edits the files. The phases blend together, and Claude uses tools in each phase.",
        bn: "টার্ন 3 file edit করে। ধাপগুলো একটার সঙ্গে আরেকটা মিশে যায়, আর প্রতিটা ধাপে Claude tool ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Turn 3: edit", bn: "টার্ন 3: edit" } }],
    },
    {
      title: { en: "Verify the result", bn: "ফলাফল যাচাই" },
      body: {
        en: "The same turn runs the tests again. This is ground truth from the environment. Use the switch: tests that can pass, or tests that never pass (example case).",
        bn: "একই টার্নে আবার টেস্ট চলে। এটা environment থেকে আসা ground truth। সুইচ দিন: টেস্ট pass করতে পারে, বা কখনো pass করে না (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "Tests run again", bn: "টেস্ট আবার চলে" } }, { kind: "change", text: { en: "Pass or still failing", bn: "pass বা এখনও ব্যর্থ" } }],
    },
    {
      title: { en: "Final text-only turn", bn: "শেষ শুধু-text টার্ন" },
      body: {
        en: "Claude answers with text and no tool calls. That is the end of the work cycle: three turns with tool calls plus one final text-only turn, 4 turns. Done is the model's own opinion.",
        bn: "Claude tool call ছাড়া text দিয়ে উত্তর দেয়। এটা কাজের চক্রের শেষ: tool call সহ তিন টার্ন আর শেষে একটা শুধু-text টার্ন, মোট 4। \"শেষ\" মানে model-এর নিজের মত।",
      },
      changed: [{ kind: "add", text: { en: "No tool calls: 4 turns", bn: "tool call নেই: 4 টার্ন" } }],
    },
    {
      title: { en: "Stop hook runs npm test", bn: "Stop hook npm test চালায়" },
      body: {
        en: "A Stop hook runs when Claude finishes. The team's hook runs npm test. If the tests pass, the hook lets Claude stop and the run ends.",
        bn: "Claude শেষ করলে একটা Stop hook চলে। টিমের hook npm test চালায়। টেস্ট pass করলে hook থামতে দেয়, আর run শেষ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Stop hook: npm test", bn: "Stop hook: npm টেস্ট" } }],
    },
    {
      title: { en: "Hook blocks the stop", bn: "hook থামা আটকায়" },
      body: {
        en: "If the tests fail, the hook returns decision block with a reason, and Claude keeps working. stop_hook_active is true now. Example numbers: one turn for each continuation.",
        bn: "টেস্ট fail করলে hook একটা reason সহ decision block দেয়, আর Claude কাজ চালায়। এখন stop_hook_active true। উদাহরণ সংখ্যা: প্রতি continuation-এ একটা টার্ন।",
      },
      changed: [{ kind: "add", text: { en: "Reason goes back to Claude", bn: "reason Claude-এর কাছে ফেরে" } }, { kind: "change", text: { en: "stop_hook_active: true", bn: "stop_hook_active এখন true" } }],
    },
    {
      title: { en: "Only a stop rule ends it", bn: "শুধু stop rule থামায়" },
      body: {
        en: "Tests that never pass would block again and again. After 8 continuations in a row, Claude Code ends the turn. max_turns 30 and max_budget_usd 5.00 are the CI limits. Both are off by default.",
        bn: "যে টেস্ট কখনো pass করে না, hook বারবার আটকাত। পরপর 8 বার continuation হলে Claude Code টার্ন শেষ করে। CI সীমা max_turns 30 আর max_budget_usd 5.00। ডিফল্টে দুটোই বন্ধ।",
      },
      changed: [{ kind: "add", text: { en: "Stop rules: cap 8, limits", bn: "stop rule: সীমা 8, limits" } }],
    },
  ],
  recap: {
    en: "An agent gathers, acts, verifies, and repeats. Each tool result feeds the next turn. Only a stop rule ends the loop: no tool calls, a limit, or the hook cap. Turn counts after step 3 are example numbers.",
    bn: "agent সংগ্রহ করে, কাজ করে, যাচাই করে, আবার শুরু করে। প্রতিটা tool result পরের টার্নে যায়। শুধু একটা stop rule loop থামায়: tool call না থাকা, একটা সীমা, বা hook-এর সীমা। ধাপ 3-এর পরের টার্ন সংখ্যা উদাহরণ।",
  },
  learn: [
    { text: { en: "What the three phases are", bn: "তিনটা ধাপ কী কী" }, step: 1 },
    { text: { en: "Each tool result feeds the next turn", bn: "প্রতিটা tool result পরের টার্নে যায়" }, step: 3 },
    { text: { en: "The loop ends with no tool calls", bn: "tool call না থাকলে loop শেষ" }, step: 4 },
    { text: { en: "How a Stop hook blocks \"done\"", bn: "Stop hook কীভাবে \"শেষ\" আটকায়" }, step: 6 },
    { text: { en: "Why a stop rule must exist", bn: "কেন stop rule থাকতে হয়" }, step: 7 },
  ],
};

import type { VisualDef } from "./defs.ts";

/** The text of the "claude-for-qa" visual. Token sizes are example numbers; the page gives none. */
export const DEF: VisualDef = {
  id: "claude-for-qa",
  title: { en: "One turn of the agent loop", bn: "এজেন্ট লুপের একটা turn" },
  promise: {
    en: "Run gather, act and verify, then switch the permission mode and see which step is blocked and how the context grows.",
    bn: "gather, act আর verify চালান, তারপর permission mode বদলান আর দেখুন কোন ধাপ আটকে যায় ও context কীভাবে বাড়ে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Ask for a fix", bn: "ঠিক করতে বলুন" },
      body: {
        en: "You ask Claude to fix the failing tests. Some context is already loaded before you type (CLAUDE.md, memory). Token sizes on this stage are example numbers.",
        bn: "আপনি Claude-কে fail করা test ঠিক করতে বলেন। লেখার আগেই কিছু context লোড থাকে (CLAUDE.md, memory)। এই stage-এর token সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Start context: 5k (example)", bn: "শুরুর context: 5k (উদাহরণ)" } }],
    },
    {
      title: { en: "Gather context", bn: "context সংগ্রহ" },
      body: {
        en: "Claude runs the suite and reads the errors, then reads the source. Each tool result goes into the context window. That is two turns, and each request sends the whole window again.",
        bn: "Claude suite চালায়, error পড়ে, তারপর source পড়ে। প্রতিটি tool result context window-এ যায়। এটা দুটো turn, আর প্রতিটি request পুরো window আবার পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "2 turns: Bash, then Read", bn: "২টা turn: Bash, তারপর Read" } }, { kind: "change", text: { en: "Context sent: 8k", bn: "পাঠানো context: 8k" } }],
    },
    {
      title: { en: "Act: edit a file", bn: "কাজ: file edit" },
      body: {
        en: "Claude edits the source file. The permission mode decides: plan blocks the edit, default asks you first, auto lets a classifier check. Try each mode with the switch.",
        bn: "Claude source file edit করে। permission mode ঠিক করে: plan edit আটকায়, default আগে আপনাকে জিজ্ঞেস করে, auto-তে classifier যাচাই করে। সুইচ দিয়ে প্রতিটা mode দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Permission gate on the edit", bn: "edit-এর permission gate" } }, { kind: "change", text: { en: "Plan: edit blocked", bn: "plan-এ edit আটকানো" } }],
    },
    {
      title: { en: "Verify: run tests", bn: "যাচাই: test চালান" },
      body: {
        en: "Claude runs the tests again to check its own edit. This is turn 4. The context is sent again, and it is bigger than before. In plan mode there was no edit, so nothing runs here.",
        bn: "Claude নিজের edit যাচাই করতে আবার test চালায়। এটা ৪ নম্বর turn। context আবার পাঠানো হয়, আর আগের চেয়ে বড়। plan mode-এ edit হয়নি, তাই এখানে কিছু চলে না।",
      },
      changed: [{ kind: "add", text: { en: "Turn 4: tests run again", bn: "টার্ন ৪: test আবার চলে" } }, { kind: "change", text: { en: "Context sent: 10.5k", bn: "পাঠানো context: 10.5k" } }],
    },
    {
      title: { en: "The loop ends", bn: "লুপ শেষ হয়" },
      body: {
        en: "Claude replies with no tool call, so the loop ends. A turn is one pass through the loop. In plan mode the loop ended earlier, with a plan and no edit.",
        bn: "Claude tool call ছাড়া উত্তর দেয়, তাই লুপ শেষ হয়। turn মানে লুপের একটা পাক। plan mode-এ লুপ আগেই শেষ হয়, একটা plan দিয়ে, কোনো edit ছাড়া।",
      },
      changed: [{ kind: "add", text: { en: "Reply with no tool call", bn: "tool call ছাড়া উত্তর" } }, { kind: "change", text: { en: "Final turn: 12k sent", bn: "শেষ turn: 12k পাঠানো" } }],
    },
    {
      title: { en: "Context re-sent", bn: "context আবার পাঠানো" },
      body: {
        en: "The window does not reset between turns. Claude Code sends the whole context with every request, so the bars only grow, and the billed total is their sum. These sizes are examples.",
        bn: "turn-এর মাঝে window reset হয় না। Claude Code প্রতিটি request-এ পুরো context পাঠায়, তাই বারগুলো শুধু বাড়ে, আর মোট বিল তাদের যোগফল। সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Billed total: sum of the bars", bn: "মোট বিল: বারগুলোর যোগফল" } }],
    },
    {
      title: { en: "Break it: shared DB", bn: "ভাঙুন: shared DB" },
      body: {
        en: "A test writes to a shared database. A checkpoint cannot undo actions on remote systems, so the write stays. The permission mode is your control: plan blocks it, default asks, auto checks.",
        bn: "একটা test shared database-এ লেখে। checkpoint দিয়ে remote system-এর কাজ ফেরানো যায় না, তাই লেখা থেকে যায়। আপনার নিয়ন্ত্রণ permission mode: plan আটকায়, default জিজ্ঞেস করে, auto যাচাই করে।",
      },
      changed: [{ kind: "add", text: { en: "Write to a shared database", bn: "shared database-এ লেখা" } }, { kind: "change", text: { en: "Checkpoint cannot undo it", bn: "checkpoint ফেরাতে পারে না" } }],
    },
  ],
  learn: [
    { text: { en: "Gather, act, verify: the three phases", bn: "gather, act, verify: তিনটা ধাপ" }, step: 3 },
    { text: { en: "A turn ends when there is no tool call", bn: "tool call না থাকলে turn শেষ" }, step: 4 },
    { text: { en: "The whole context is re-sent each turn", bn: "প্রতি turn-এ পুরো context আবার যায়" }, step: 5 },
    { text: { en: "The permission mode gates the edit", bn: "permission mode edit-কে আটকায়" }, step: 2 },
    { text: { en: "A checkpoint cannot undo a database write", bn: "checkpoint database-এর লেখা ফেরায় না" }, step: 6 },
  ],
  recap: {
    en: "Claude loops through gather, act and verify until a reply has no tool call. Each request re-sends the whole context, so the bill only grows. The permission mode decides which step is blocked. Token sizes are examples.",
    bn: "Claude gather, act আর verify-এর লুপে ঘোরে, যতক্ষণ না কোনো উত্তরে tool call থাকে না। প্রতিটি request পুরো context আবার পাঠায়, তাই বিল শুধু বাড়ে। permission mode ঠিক করে কোন ধাপ আটকাবে। token সংখ্যা উদাহরণ।",
  },
};

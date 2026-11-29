import type { VisualDef } from "./defs.ts";

/** The text of the guardrails visual. The token numbers are example numbers (the page gives none). */
export const DEF: VisualDef = {
  id: "harness-guardrails",
  title: { en: "Checks around the agent", bn: "এজেন্টের চারপাশে চেক" },
  promise: {
    en: "Send a request past input, tool and output checks and a human approval gate, then switch the input check between parallel and first.",
    bn: "একটা অনুরোধ ইনপুট, টুল ও আউটপুট চেক আর মানুষের অনুমোদনের গেটের ভেতর দিয়ে পাঠান, তারপর ইনপুট চেক সমান্তরাল ও আগে চালানোর মধ্যে বদলান।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Input check runs", bn: "ইনপুট চেক চলে" },
      body: {
        en: "The user prompt first meets an input guardrail. It checks the initial user input, and only for the first agent in the chain. This prompt passes.",
        bn: "ব্যবহারকারীর প্রম্পট প্রথমে একটা input guardrail-এর সামনে পড়ে। সে শুধু শুরুর ইনপুট চেক করে, আর শুধু চেইনের প্রথম এজেন্টের জন্য। এই প্রম্পট পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Input guardrail on the prompt", bn: "প্রম্পটে input guardrail" } }],
    },
    {
      title: { en: "Parallel or first", bn: "সমান্তরাল না আগে" },
      body: {
        en: "By default the input check runs in parallel with the agent (run_in_parallel=True). With False it completes before the agent starts. Use the switch. Token numbers here are example numbers.",
        bn: "ডিফল্টভাবে input চেক এজেন্টের সাথে সমান্তরালে চলে (run_in_parallel=True)। False দিলে এজেন্ট শুরুর আগেই চেক শেষ হয়। সুইচ ব্যবহার করুন। টোকেনের সংখ্যাগুলো নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Switch: run_in_parallel", bn: "সুইচ: run_in_parallel" } },
        { kind: "change", text: { en: "Agent runs with the check, or waits", bn: "এজেন্ট চেকের সাথে চলে, বা অপেক্ষা করে" } },
      ],
    },
    {
      title: { en: "Tripwire halts agent", bn: "ট্রিপওয়্যার এজেন্ট থামায়" },
      body: {
        en: "A risky prompt sets the tripwire. The runner raises InputGuardrailTripwireTriggered and halts the agent. Parallel: the agent already spent tokens (example: 300). Check first: it never ran, 0 tokens, no tool.",
        bn: "একটা ঝুঁকির প্রম্পট tripwire ট্রিগার করে। runner InputGuardrailTripwireTriggered দেয় আর এজেন্ট থামায়। সমান্তরালে এজেন্ট আগেই টোকেন খরচ করেছে (নমুনা: 300)। আগে চেক করলে সে চলেইনি: 0 টোকেন, কোনো টুল নয়।",
      },
      changed: [
        { kind: "add", text: { en: "Tripwire raised", bn: "ট্রিপওয়্যার ট্রিগার হলো" } },
        { kind: "change", text: { en: "Tokens spent: 300 or 0", bn: "টোকেন খরচ: 300 বা 0" } },
      ],
    },
    {
      title: { en: "Check before tool", bn: "টুলের আগে চেক" },
      body: {
        en: "A new prompt passes. The agent asks for a function tool. An input tool guardrail runs before it. It can skip the call, replace the output with a message, or raise a tripwire. Here it passes.",
        bn: "একটা নতুন প্রম্পট পাস করে। এজেন্ট একটা function tool চায়। তার আগে একটা input tool guardrail চলে। সে কলটা বাদ দিতে, আউটপুটের জায়গায় মেসেজ দিতে বা tripwire দিতে পারে। এখানে সে পাস করে।",
      },
      changed: [{ kind: "add", text: { en: "Tool guardrail before the call", bn: "কলের আগে tool guardrail" } }],
    },
    {
      title: { en: "Tool, then output check", bn: "টুল, তারপর আউটপুট চেক" },
      body: {
        en: "The tool runs. An output tool guardrail checks the result and can replace it or raise a tripwire. Then an output guardrail checks the final output before the user sees it.",
        bn: "টুলটা চলে। একটা output tool guardrail ফলাফল চেক করে, আর সেটা বদলাতে বা tripwire দিতে পারে। তারপর একটা output guardrail ফাইনাল আউটপুট চেক করে, ব্যবহারকারী দেখার আগে।",
      },
      changed: [
        { kind: "add", text: { en: "Tool guardrail after the call", bn: "কলের পরে tool guardrail" } },
        { kind: "add", text: { en: "Output guardrail on the reply", bn: "উত্তরে output guardrail" } },
      ],
    },
    {
      title: { en: "Approval pauses run", bn: "অনুমোদনে রান থামে" },
      body: {
        en: "A tool with needs_approval set to True does not run at once. With no decision stored, the run pauses and RunResult.interruptions lists the pending call. A person must decide.",
        bn: "needs_approval True দেওয়া টুল সাথে সাথে চলে না। কোনো সিদ্ধান্ত জমা না থাকলে রান থেমে যায়, আর RunResult.interruptions অপেক্ষমান কলটা দেখায়। একজন মানুষকে সিদ্ধান্ত নিতে হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Person approval gate", bn: "মানুষের অনুমোদনের গেট" } },
        { kind: "change", text: { en: "Run paused, 1 pending", bn: "রান থেমেছে, 1টা অপেক্ষমান" } },
      ],
    },
    {
      title: { en: "Person rejects", bn: "মানুষ বাতিল করে" },
      body: {
        en: "The person calls state.reject(...). The run resumes where it stopped, and the agent gets the standard rejection text of the SDK. The tool never runs.",
        bn: "মানুষটা state.reject(...) দেয়। রান যেখানে থেমেছিল সেখান থেকে চলে, আর এজেন্ট SDK-র স্ট্যান্ডার্ড rejection টেক্সট পায়। টুল কখনো চলে না।",
      },
      changed: [{ kind: "change", text: { en: "Call rejected, tool not run", bn: "কল বাতিল, টুল চলেনি" } }],
    },
    {
      title: { en: "Hook blocks in Claude Code", bn: "Claude Code-এ hook ব্লক করে" },
      body: {
        en: "Claude Code has no guardrail object; hooks do the job. A PreToolUse hook can return permissionDecision deny, for example for rm -rf. A silent hook never approves: the normal permission rules decide.",
        bn: "Claude Code-এ guardrail অবজেক্ট নেই; hook সেই কাজ করে। PreToolUse hook permissionDecision deny দিতে পারে, যেমন rm -rf-এর জন্য। চুপ থাকা hook কখনো approve করে না: স্বাভাবিক permission rule সিদ্ধান্ত নেয়।",
      },
      changed: [{ kind: "add", text: { en: "PreToolUse hook: deny", bn: "PreToolUse hook: ব্লক" } }],
    },
  ],
  learn: [
    { text: { en: "Four places where a check can sit", bn: "চেক বসতে পারে এমন চারটা জায়গা" }, step: 4 },
    { text: { en: "What a tripwire does", bn: "tripwire কী করে" }, step: 2 },
    { text: { en: "Why a parallel input check can cost tokens", bn: "সমান্তরাল input চেকে কেন টোকেন খরচ হয়" }, step: 2 },
    { text: { en: "How needs_approval pauses a run", bn: "needs_approval কীভাবে রান থামায়" }, step: 5 },
    { text: { en: "How hooks do the job in Claude Code", bn: "Claude Code-এ hook কীভাবে কাজটা করে" }, step: 7 },
  ],
  recap: {
    en: "Checks sit on the input, before and after a tool, and on the output. A tripped input check halts the agent; with run_in_parallel=False it halts before any token is spent. needs_approval pauses for a person. Token numbers are examples.",
    bn: "চেক বসে ইনপুটে, টুলের আগে ও পরে, আর আউটপুটে। input চেক ট্রিপ করলে এজেন্ট থামে; run_in_parallel=False হলে কোনো টোকেন খরচের আগেই থামে। needs_approval একজন মানুষের জন্য থামিয়ে রাখে। টোকেনের সংখ্যা নমুনা।",
  },
};

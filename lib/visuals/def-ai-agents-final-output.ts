import type { VisualDef } from "./defs.ts";

/** The text of the Final Output visual. The three runs are the page's invented triage example. */
export const DEF: VisualDef = {
  id: "ai-agents-final-output",
  title: { en: "Three runs, three endings", bn: "তিনটা রান, তিন রকম শেষ" },
  promise: {
    en: "Send three runs through the result message and see which one may be trusted as an answer.",
    bn: "তিনটা রান result message-এর ভেতর দিয়ে পাঠান আর দেখুন কোনটাকে উত্তর হিসেবে বিশ্বাস করা যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Loop ends, result sent", bn: "লুপ শেষ, result আসে" },
      body: {
        en: "The loop ends when Claude answers with no tool calls. The SDK sends a result message. Its subtype tells you how the run ended, so read it first.",
        bn: "Claude কোনো tool call ছাড়া উত্তর দিলে লুপ শেষ হয়। SDK একটা result message পাঠায়। এর subtype বলে রান কীভাবে শেষ হলো, তাই আগে সেটা পড়ুন।",
      },
      changed: [{ kind: "add", text: { en: "ResultMessage with a subtype", bn: "subtype সহ ResultMessage" } }],
    },
    {
      title: { en: "Run 1: success", bn: "রান 1: success" },
      body: {
        en: "Run 1 ends with success and a structured_output. All four checks pass, so the ticket is updated. This is the page's invented triage example.",
        bn: "রান 1 শেষ হয় success আর একটা structured_output নিয়ে। চারটা চেকই পাস করে, তাই ticket আপডেট হয়। এটা পেজের বানানো triage উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Run 1 goes to the ticket", bn: "রান 1 যায় ticket-এ" } }],
    },
    {
      title: { en: "Run 2: turn limit", bn: "রান 2: turn সীমা" },
      body: {
        en: "Run 2 hit the turn limit. Its subtype is error_max_turns and it has no result text. Only success has a result, so this run goes to review.",
        bn: "রান 2 turn-এর সীমায় পৌঁছেছে। এর subtype error_max_turns, আর কোনো result text নেই। শুধু success-এ result থাকে, তাই এই রান review-তে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Run 2 goes to review", bn: "রান 2 যায় review-তে" } }],
    },
    {
      title: { en: "Run 3: refusal", bn: "রান 3: refusal" },
      body: {
        en: "In run 3 the stop_reason is refusal: the model declined the request. The docs say to check stop_reason to find a refusal, so this run goes to review too.",
        bn: "রান 3-এ stop_reason হলো refusal: model অনুরোধটা প্রত্যাখ্যান করেছে। Docs বলে refusal ধরতে stop_reason দেখতে হয়, তাই এই রানও review-তে যায়।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: refusal", bn: "stop_reason হলো refusal" } }, { kind: "change", text: { en: "2 runs in review", bn: "২টা রান review-তে" } }],
    },
    {
      title: { en: "Check, then trust", bn: "আগে চেক, পরে বিশ্বাস" },
      body: {
        en: "The code trusts a run only when the subtype is success, is_error is false, structured_output is there, and stop_reason is not refusal. Switch structured_output off and watch run 1 fail.",
        bn: "কোড রান বিশ্বাস করে শুধু তখন, যখন subtype success, is_error false, structured_output আছে আর stop_reason refusal নয়। structured_output বন্ধ করুন, রান 1 ব্যর্থ হবে।",
      },
      changed: [{ kind: "add", text: { en: "Gate with four checks", bn: "চারটা চেকের গেট" } }, { kind: "change", text: { en: "success alone is not enough", bn: "শুধু success যথেষ্ট নয়" } }],
    },
    {
      title: { en: "Handoff to Security agent", bn: "Security agent-কে handoff" },
      body: {
        en: "Later the triage agent hands security bugs to a Security agent with the tool transfer_to_security_agent. The runner switches to the new agent and runs the loop again.",
        bn: "পরে triage agent security bug দেয় Security agent-কে, transfer_to_security_agent tool দিয়ে। runner নতুন agent-এ বদলে লুপ আবার চালায়।",
      },
      changed: [{ kind: "add", text: { en: "Security agent", bn: "Security এজেন্ট" } }],
    },
    {
      title: { en: "Log last_agent", bn: "last_agent লগ করুন" },
      body: {
        en: "final_output comes from the last agent that ran, not the first one. The team logs last_agent with each final_output, so they know who wrote the answer.",
        bn: "final_output আসে শেষ যে agent চলেছে তার কাছ থেকে, প্রথমটার থেকে নয়। টিম প্রতিটা final_output-এর সঙ্গে last_agent লগ করে, তাই জানা যায় উত্তর কে লিখেছে।",
      },
      changed: [{ kind: "add", text: { en: "last_agent in the log", bn: "লগে last_agent" } }],
    },
  ],
  learn: [
    { text: { en: "Why you read the subtype first", bn: "কেন আগে subtype পড়তে হয়" }, step: 0 },
    { text: { en: "Which runs have a result text", bn: "কোন রানে result text থাকে" }, step: 2 },
    { text: { en: "Why a refusal needs the stop_reason check", bn: "refusal ধরতে কেন stop_reason চেক লাগে" }, step: 3 },
    { text: { en: "Why success alone is not enough", bn: "কেন শুধু success যথেষ্ট নয়" }, step: 4 },
    { text: { en: "What last_agent tells you after a handoff", bn: "handoff-এর পরে last_agent কী বলে" }, step: 6 },
  ],
  recap: {
    en: "Read the subtype, then run all four checks. In the page's example 1 run of 3 is accepted and 2 go to review. After a handoff, log last_agent.",
    bn: "আগে subtype পড়ুন, তারপর চারটা চেকই চালান। পেজের উদাহরণে ৩টার মধ্যে ১টা রান গ্রহণ হয়, আর ২টা review-তে যায়। handoff-এর পরে last_agent লগ করুন।",
  },
};

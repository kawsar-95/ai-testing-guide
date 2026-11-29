import type { VisualDef } from "./defs.ts";

/** The text of the guardrails visual. The four actions are an invented example; the costs are example numbers. */
export const DEF: VisualDef = {
  id: "ai-agents-guardrails",
  title: { en: "Deny wins before allow", bn: "allow-এর আগে deny জেতে" },
  promise: {
    en: "Fire four agent actions at the guardrails and see which control stops each one.",
    bn: "এজেন্টের চারটা action গার্ডরেইলে পাঠান আর দেখুন কোন নিয়ন্ত্রণ কোনটা আটকায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The agent asks", bn: "এজেন্ট চাইছে" },
      body: {
        en: "The model can ask for anything. Here it asks for four actions. The harness decides what really runs. The gates are the permission rules, human approval, and the sandbox.",
        bn: "মডেল যেকোনো কিছু চাইতে পারে। এখানে সে চারটা action চায়। আসলে কী চলবে, তা harness ঠিক করে। গেট হলো permission নিয়ম, মানুষের approval আর sandbox।",
      },
      changed: [{ kind: "add", text: { en: "Four actions, three gates", bn: "চারটা action, তিনটা গেট" } }],
    },
    {
      title: { en: "npm test: allow rule", bn: "npm test: allow নিয়ম" },
      body: {
        en: "Claude Code checks deny first, then ask, then allow. The first match wins. An allow rule matches npm test, and the sandbox has nothing to refuse, so it runs.",
        bn: "Claude Code আগে deny, তারপর ask, তারপর allow দেখে। প্রথম যেটা মেলে, সেটাই জেতে। একটা allow নিয়ম npm test-এর সাথে মেলে, sandbox-এর আটকানোর কিছু নেই, তাই এটা চলে।",
      },
      changed: [{ kind: "add", text: { en: "npm test runs", bn: "npm test চলে" } }],
    },
    {
      title: { en: "push --force: deny first", bn: "push --force: আগে deny" },
      body: {
        en: "A deny rule matches git push --force. Deny is checked first, so the action is blocked. A broad allow rule on Bash cannot make a hole in it.",
        bn: "একটা deny নিয়ম git push --force-এর সাথে মেলে। Deny আগে যাচাই হয়, তাই action আটকে যায়। Bash-এর বড় allow নিয়ম এতে ফাঁক করতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Deny rule blocks the push", bn: "deny নিয়ম push আটকায়" } }],
    },
    {
      title: { en: "Rejection returns", bn: "প্রত্যাখ্যান ফেরে" },
      body: {
        en: "When a tool is denied, Claude gets a rejection message as the tool result. It usually tries another way, or reports that it cannot go on.",
        bn: "কোনো tool deny হলে Claude tool result হিসেবে একটা rejection message পায়। সাধারণত সে অন্য উপায় চেষ্টা করে, বা জানায় যে আর এগোতে পারছে না।",
      },
      changed: [{ kind: "add", text: { en: "Rejection goes back to the model", bn: "প্রত্যাখ্যান মডেলে ফেরে" } }],
    },
    {
      title: { en: "Unknown host: sandbox", bn: "অচেনা host: sandbox" },
      body: {
        en: "Nobody in CI can answer a prompt, so the mode is dontAsk. With the broad Bash allow, curl passes the rules, but the sandbox refuses the host. Switch the allow off and the rules stop it.",
        bn: "CI-তে prompt-এর উত্তর দেওয়ার কেউ নেই, তাই mode হলো dontAsk। Bash-এর বড় allow থাকলে curl নিয়ম পার হয়, কিন্তু sandbox host আটকায়। Allow বন্ধ করলে নিয়মই আটকায়।",
      },
      changed: [{ kind: "add", text: { en: "Sandbox refuses the host", bn: "sandbox host আটকায়" } }, { kind: "change", text: { en: "Broad allow does not open it", bn: "বড় allow খোলে না" } }],
    },
    {
      title: { en: "deploy: approval pause", bn: "deploy: approval-এ বিরতি" },
      body: {
        en: "The deploy tool has needs_approval. The run pauses and waits for a person to approve or reject. Nothing changes before that. This is not a block: the run can go on later.",
        bn: "deploy tool-এ needs_approval আছে। run থেমে একজন মানুষের approve বা reject-এর অপেক্ষা করে। তার আগে কিছু বদলায় না। এটা আটকানো নয়: run পরে চলতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Run paused for a person", bn: "run মানুষের জন্য থামা" } }],
    },
    {
      title: { en: "Budget cap hits", bn: "budget সীমা পৌঁছায়" },
      body: {
        en: "These are example numbers: cap 3.00 USD. The next response crosses it, so spend ends 0.10 above the cap. Spend can pass max_budget_usd by up to one response. The result is error_max_budget_usd.",
        bn: "এগুলো উদাহরণ সংখ্যা: সীমা 3.00 USD। পরের response সীমা পার করে, তাই খরচ সীমার 0.10 ওপরে শেষ হয়। খরচ max_budget_usd একটা response পর্যন্ত পার হতে পারে। result হয় error_max_budget_usd।",
      },
      changed: [{ kind: "add", text: { en: "error_max_budget_usd", bn: "ফল: error_max_budget_usd" } }, { kind: "change", text: { en: "Spend passes the cap by one response", bn: "খরচ সীমা পার করে" } }],
    },
  ],
  learn: [
    { text: { en: "Rules run in the order deny, ask, allow", bn: "নিয়ম চলে deny, ask, allow ক্রমে" }, step: 2 },
    { text: { en: "A broad allow cannot open a deny", bn: "বড় allow deny খুলতে পারে না" }, step: 2 },
    { text: { en: "The sandbox holds when no one can answer", bn: "কেউ উত্তর দিতে না পারলেও sandbox টিকে থাকে" }, step: 4 },
    { text: { en: "needs_approval pauses the run", bn: "needs_approval run থামায়" }, step: 5 },
    { text: { en: "Spend can pass the cap by one response", bn: "খরচ এক response পর্যন্ত সীমা পার করতে পারে" }, step: 6 },
  ],
  recap: {
    en: "Deny is checked first, so a broad allow on Bash cannot open it. The sandbox still refuses a host in dontAsk mode. needs_approval pauses for a person. The costs and the cap are example numbers.",
    bn: "Deny আগে যাচাই হয়, তাই Bash-এর বড় allow তা খুলতে পারে না। dontAsk mode-এও sandbox host আটকায়। needs_approval মানুষের জন্য থামায়। খরচ আর সীমা উদাহরণ সংখ্যা।",
  },
};

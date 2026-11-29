import type { VisualDef } from "./defs.ts";

/** The text of the permission-rules visual. The calls and the rule Bash(aws s3 *) are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "harness-permission-rules",
  title: { en: "First matching rule wins", bn: "প্রথম মেলা rule-ই জেতে" },
  promise: {
    en: "Send a tool call through the deny, ask and allow lists and see which rule decides.",
    bn: "একটা টুল কল deny, ask আর allow লিস্টের ভেতর দিয়ে পাঠান এবং দেখুন কোন rule সিদ্ধান্ত নেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A call arrives", bn: "একটা কল আসে" },
      body: {
        en: "The model asks for a tool call. Claude Code checks it against the permission rules before it runs. Pick a call below. The calls are example calls.",
        bn: "মডেল একটা টুল কল চায়। চালানোর আগে Claude Code সেটা permission rule-এর সঙ্গে মিলিয়ে দেখে। নিচে একটা কল বেছে নিন। কলগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "A tool call to check", bn: "যাচাইয়ের জন্য একটা কল" } }, { kind: "add", text: { en: "Rules in three lists", bn: "তিনটা লিস্টে rule" } }],
    },
    {
      title: { en: "Deny is checked first", bn: "আগে deny দেখা হয়" },
      body: {
        en: "Claude Code checks the deny list first. If a deny rule fits the call, that rule wins at once and the check stops.",
        bn: "Claude Code আগে deny লিস্ট দেখে। কোনো deny rule কলটার সঙ্গে মিললে সেই rule সঙ্গে সঙ্গে জেতে এবং যাচাই থেমে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Deny gate checks first", bn: "deny গেট আগে দেখে" } }],
    },
    {
      title: { en: "Then ask, then allow", bn: "তারপর ask, তারপর allow" },
      body: {
        en: "With no deny match, the ask rules are checked, then the allow rules. The first match sets the outcome. Rules that fit but come later are never reached.",
        bn: "deny না মিললে ask rule দেখা হয়, তারপর allow rule। প্রথম মিলই ফলাফল ঠিক করে। যে rule মেলে কিন্তু পরে আসে, সেটা কখনো দেখাই হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Ask gate, then allow gate", bn: "ask গেট, তারপর allow গেট" } }, { kind: "change", text: { en: "Check stops at first match", bn: "প্রথম মিলে যাচাই থামে" } }],
    },
    {
      title: { en: "Deny beats allow", bn: "deny জেতে allow-এর ওপর" },
      body: {
        en: "Try aws s3 ls. The allow rule Bash(aws s3 *) is an example rule. It fits, but so does Bash(aws *) in deny. Deny is checked first, so the call is blocked.",
        bn: "aws s3 ls চেষ্টা করুন। allow rule Bash(aws s3 *) একটা নমুনা rule। এটা মেলে, কিন্তু deny-তে Bash(aws *)-ও মেলে। deny আগে দেখা হয়, তাই কলটা আটকে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Deny wins over a matching allow", bn: "মেলা allow-এর ওপরেও deny জেতে" } }],
    },
    {
      title: { en: "No match: mode decides", bn: "মিল নেই: মোড ঠিক করে" },
      body: {
        en: "Try git push. No rule fits it, so the permission mode decides. In default mode, Claude Code prompts before most shell commands. The mode here is an example setting.",
        bn: "git push চেষ্টা করুন। কোনো rule মেলে না, তাই permission mode ঠিক করে। default mode-এ Claude Code বেশিরভাগ shell কমান্ডের আগে জিজ্ঞেস করে। এখানকার মোড একটা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Mode: default, asks you", bn: "মোড: default, আপনাকে জিজ্ঞেস করে" } }],
    },
    {
      title: { en: "Rules are not the model's", bn: "rule মডেলের হাতে নেই" },
      body: {
        en: "Claude Code enforces the rules, not the model. The model cannot change them, so a prompt cannot talk the agent past a deny rule.",
        bn: "Claude Code নিজেই rule প্রয়োগ করে, মডেল না। মডেল এগুলো বদলাতে পারে না, তাই কোনো prompt এজেন্টকে deny rule পার করাতে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Rules enforced by Claude Code", bn: "Claude Code rule প্রয়োগ করে" } }],
    },
    {
      title: { en: "A sandbox around Bash", bn: "Bash-এর চারপাশে sandbox" },
      body: {
        en: "A rule controls tools. The sandbox is an OS-enforced boundary around the shell commands. It covers shell commands only, and it is off by default. Try npm run test.",
        bn: "rule টুল নিয়ন্ত্রণ করে। sandbox হলো shell কমান্ডের চারপাশে অপারেটিং সিস্টেমের দেয়াল। এটা শুধু shell কমান্ড কভার করে এবং ডিফল্টভাবে বন্ধ। npm run test চেষ্টা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Sandbox around the shell", bn: "shell-এর চারপাশে sandbox" } }, { kind: "change", text: { en: "Allowed Bash call runs inside", bn: "অনুমোদিত Bash কল ভেতরে চলে" } }],
    },
  ],
  learn: [
    { text: { en: "The check order: deny, ask, allow", bn: "যাচাইয়ের ক্রম: deny, ask, allow" }, step: 1 },
    { text: { en: "Why deny beats a matching allow", bn: "মেলা allow থাকলেও কেন deny জেতে" }, step: 3 },
    { text: { en: "What happens when no rule fits", bn: "কোনো rule না মিললে কী হয়" }, step: 4 },
    { text: { en: "Who enforces the rules", bn: "কে rule প্রয়োগ করে" }, step: 5 },
    { text: { en: "What the sandbox adds for Bash", bn: "Bash-এর জন্য sandbox কী যোগ করে" }, step: 6 },
  ],
  recap: {
    en: "Deny is checked first, then ask, then allow. The first match decides. If no rule fits, the mode decides. Claude Code enforces the rules, and the sandbox wraps shell commands. The calls and the rule Bash(aws s3 *) are examples.",
    bn: "আগে deny, তারপর ask, তারপর allow দেখা হয়। প্রথম মিলই সিদ্ধান্ত নেয়। কোনো rule না মিললে মোড ঠিক করে। Claude Code rule প্রয়োগ করে, আর sandbox shell কমান্ড ঘিরে রাখে। কলগুলো আর Bash(aws s3 *) rule নমুনা।",
  },
};

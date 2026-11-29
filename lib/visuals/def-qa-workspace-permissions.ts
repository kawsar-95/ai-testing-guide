import type { VisualDef } from "./defs.ts";

/** The text of the permissions visual. */
export const DEF: VisualDef = {
  id: "qa-workspace-permissions",
  title: { en: "Which rule wins: deny, ask, allow", bn: "কোন রুল জেতে: deny, ask, allow" },
  promise: {
    en: "Send three tool calls through the rule list and see the first match decide.",
    bn: "তিনটা টুল কল রুলের তালিকার ভেতর দিয়ে পাঠান আর দেখুন প্রথম মিল সিদ্ধান্ত নেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A call arrives", bn: "একটা কল আসে" },
      body: {
        en: "Claude wants to run Read(./.env). Claude Code, not the model, checks the rules. It starts with the deny rules. Example calls, not from the page.",
        bn: "Claude Read(./.env) চালাতে চায়। রুল দেখে Claude Code, মডেল নয়। সে শুরু করে deny রুল দিয়ে। কলগুলো উদাহরণ, পেজের নয়।",
      },
      changed: [{ kind: "add", text: { en: "Call: Read(./.env)", bn: "কল: Read(./.env)" } }],
    },
    {
      title: { en: "Deny matches", bn: "Deny মিলে যায়" },
      body: {
        en: "The deny rule Read(./.env) matches the call. The first match wins, so the call is blocked. The ask and allow rules are never looked at.",
        bn: "deny রুল Read(./.env) কলের সাথে মিলে যায়। প্রথম মিলই জেতে, তাই কলটা আটকে যায়। ask আর allow রুল দেখাই হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Blocked by deny", bn: "deny আটকাল" } }, { kind: "change", text: { en: "Rules checked: 1 of 3", bn: "দেখা রুল: 1 / 3" } }],
    },
    {
      title: { en: "Call: git push", bn: "কল: git push" },
      body: {
        en: "The next call is git push. No deny rule matches it, so it moves on to the ask rules. Example calls, not from the page.",
        bn: "পরের কল git push। কোনো deny রুল মেলে না, তাই সে ask রুলের দিকে যায়। কলগুলো উদাহরণ, পেজের নয়।",
      },
      changed: [{ kind: "add", text: { en: "Call: git push", bn: "কল: git push" } }, { kind: "change", text: { en: "Deny: no match", bn: "deny: মেলেনি" } }],
    },
    {
      title: { en: "Ask prompts you", bn: "Ask আপনাকে জিজ্ঞেস করে" },
      body: {
        en: "The ask rule Bash(git push *) matches. Claude Code prompts you before the call runs. Nothing is blocked, and nothing runs yet.",
        bn: "ask রুল Bash(git push *) মিলে যায়। কল চলার আগে Claude Code আপনাকে জিজ্ঞেস করে। কিছু আটকায়নি, আর কিছু চলেওনি।",
      },
      changed: [{ kind: "add", text: { en: "Ask rule: you are prompted", bn: "ask রুল: আপনাকে জিজ্ঞেস" } }],
    },
    {
      title: { en: "Call: playwright test", bn: "কল: playwright test" },
      body: {
        en: "The third call is npx playwright test. It matches no deny rule and no ask rule, so it reaches the allow rules. Example calls, not from the page.",
        bn: "তৃতীয় কল npx playwright test। এটা deny বা ask কোনো রুলের সাথে মেলে না, তাই allow রুলে পৌঁছায়। কলগুলো উদাহরণ, পেজের নয়।",
      },
      changed: [{ kind: "add", text: { en: "Call: playwright test", bn: "কল: playwright test" } }, { kind: "change", text: { en: "Deny, ask: no match", bn: "deny, ask: মেলেনি" } }],
    },
    {
      title: { en: "Allow runs it", bn: "Allow চালাতে দেয়" },
      body: {
        en: "The allow rule Bash(npx playwright test *) matches. The tool runs with no approval. All three gates were checked, in order.",
        bn: "allow রুল Bash(npx playwright test *) মিলে যায়। টুল অনুমোদন ছাড়াই চলে। তিনটা গেটই ক্রমানুসারে দেখা হয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Tool runs, no prompt", bn: "টুল চলে, প্রশ্ন ছাড়া" } }, { kind: "change", text: { en: "Rules checked: 3 of 3", bn: "দেখা রুল: 3 / 3" } }],
    },
    {
      title: { en: "Allow cannot beat deny", bn: "Allow, deny-কে হারাতে পারে না" },
      body: {
        en: "Now the .env call again. Use the switch to add the allow rule Read(./.env). The result is the same: deny is checked first, so the call stays blocked.",
        bn: "এবার আবার .env কল। সুইচ দিয়ে allow রুল Read(./.env) যোগ করুন। ফল একই: আগে deny দেখা হয়, তাই কল আটকেই থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Allow rule never reached", bn: "allow রুলে পৌঁছায়ই না" } }, { kind: "add", text: { en: "Still blocked by deny", bn: "তবুও deny আটকায়" } }],
    },
  ],
  learn: [
    { text: { en: "The order: deny, ask, allow", bn: "ক্রম: deny, ask, allow" }, step: 1 },
    { text: { en: "The first match wins", bn: "প্রথম মিলই জেতে" }, step: 1 },
    { text: { en: "What an ask rule does", bn: "ask রুল কী করে" }, step: 3 },
    { text: { en: "Why allow cannot carve out a deny", bn: "allow কেন deny-তে ফাঁক করতে পারে না" }, step: 6 },
  ],
  recap: {
    en: "Claude Code checks deny, then ask, then allow, and the first match wins. An allow rule cannot make an exception to a deny rule.",
    bn: "Claude Code আগে deny, তারপর ask, তারপর allow দেখে, আর প্রথম মিলই জেতে। allow রুল দিয়ে deny রুলে ব্যতিক্রম করা যায় না।",
  },
};

import type { VisualDef } from "./defs.ts";

/** The text of the permission-modes visual. The four example calls are example data. */
export const DEF: VisualDef = {
  id: "permission-modes-ladder",
  title: { en: "Six modes, one tool call", bn: "ছয়টা মোড, একটা টুল কল" },
  promise: {
    en: "Send the same four calls through each mode and see ask, run, or deny. Then add a deny rule.",
    bn: "একই চারটা কল প্রতিটা মোডে পাঠান আর দেখুন জিজ্ঞেস, চলা, না বাতিল। তারপর একটা deny রুল যোগ করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Manual: asks first", bn: "Manual: আগে জিজ্ঞেস" },
      body: {
        en: "In Manual (default) only reads run without a question. Claude Code asks before the edit and before the shell command. Four example calls. Reading .env runs too, for now.",
        bn: "Manual (default) মোডে শুধু পড়া প্রশ্ন ছাড়া চলে। এডিটের আগে আর শেল কমান্ডের আগে Claude Code জিজ্ঞেস করে। এখানে চারটা উদাহরণ কল; .env পড়াও এখন চলে।",
      },
      changed: [{ kind: "add", text: { en: "Four example calls", bn: "চারটা উদাহরণ কল" } }, { kind: "add", text: { en: "Edit and shell ask you", bn: "এডিট ও শেল জিজ্ঞেস করে" } }],
    },
    {
      title: { en: "Accept edits: edit passes", bn: "Accept edits: এডিট চলে" },
      body: {
        en: "acceptEdits runs reads and file edits without a prompt. npm test is a shell command outside the built-in read-only set, so it still asks.",
        bn: "acceptEdits মোডে পড়া আর ফাইল এডিট প্রম্পট ছাড়া চলে। npm test বিল্ট-ইন read-only সেটের বাইরের শেল কমান্ড, তাই সেটা এখনও জিজ্ঞেস করে।",
      },
      changed: [{ kind: "change", text: { en: "Edit now runs", bn: "এডিট এখন চলে" } }],
    },
    {
      title: { en: "Plan: read only", bn: "Plan: শুধু পড়া" },
      body: {
        en: "Plan mode researches and proposes. It does not edit your source, so the edit is blocked. Reads run. The shell command still needs approval.",
        bn: "Plan মোড গবেষণা করে আর প্রস্তাব দেয়। সে আপনার সোর্স এডিট করে না, তাই এডিট আটকে যায়। পড়া চলে। শেল কমান্ডে এখনও অনুমোদন লাগে।",
      },
      changed: [{ kind: "change", text: { en: "Edit is blocked", bn: "এডিট আটকে গেছে" } }],
    },
    {
      title: { en: "Auto: classifier checks", bn: "Auto: ক্লাসিফায়ার দেখে" },
      body: {
        en: "In auto a second model, the classifier, reviews actions instead of you. All four calls run, with background safety checks. It reduces prompts but does not guarantee safety.",
        bn: "Auto মোডে আপনার বদলে দ্বিতীয় একটা মডেল, ক্লাসিফায়ার, কাজগুলো দেখে। চারটা কলই চলে, সঙ্গে ব্যাকগ্রাউন্ডে নিরাপত্তা পরীক্ষা। প্রম্পট কমে, কিন্তু নিরাপত্তার নিশ্চয়তা নেই।",
      },
      changed: [{ kind: "change", text: { en: "All four calls run", bn: "চারটা কলই চলে" } }, { kind: "add", text: { en: "Classifier reviews", bn: "ক্লাসিফায়ার দেখে" } }],
    },
    {
      title: { en: "Don't ask: deny", bn: "Don't ask: বাতিল" },
      body: {
        en: "dontAsk runs reads and pre-approved tools. Anything that would prompt is denied. With no allowlist here, the edit and npm test are denied. The page suggests it for locked-down CI.",
        bn: "dontAsk মোডে পড়া আর আগে থেকে অনুমোদিত টুল চলে। যে কাজে প্রম্পট আসত, তা বাতিল হয়। এখানে allowlist নেই, তাই এডিট আর npm test বাতিল। locked-down CI-র জন্য উপযোগী।",
      },
      changed: [{ kind: "change", text: { en: "Edit and npm test denied", bn: "এডিট ও npm test বাতিল" } }],
    },
    {
      title: { en: "Bypass: no prompts", bn: "Bypass: প্রম্পট নেই" },
      body: {
        en: "bypassPermissions turns off prompts and safety checks, so every call runs. Even reading .env. Use it only in an isolated container or VM.",
        bn: "bypassPermissions মোডে প্রম্পট আর নিরাপত্তা পরীক্ষা বন্ধ, তাই সব কল চলে। এমনকি .env পড়াও। এটা শুধু আলাদা container বা VM-এ ব্যবহার করুন।",
      },
      changed: [{ kind: "change", text: { en: "Every call runs", bn: "সব কল চলে" } }],
    },
    {
      title: { en: "Deny rule beats mode", bn: "Deny রুল মোডকে হারায়" },
      body: {
        en: "Add the deny rule Read(./.env). Claude Code checks deny, ask, allow, then the mode. The first match decides, so the .env read is denied even in bypassPermissions.",
        bn: "deny রুল Read(./.env) যোগ করুন। Claude Code দেখে deny, ask, allow, তারপর মোড। প্রথম যে রুল মেলে সেটাই ঠিক করে, তাই bypassPermissions-এও .env পড়া বাতিল।",
      },
      changed: [{ kind: "add", text: { en: "Deny rule Read(./.env)", bn: "deny রুল Read(./.env)" } }, { kind: "change", text: { en: ".env read denied in bypass", bn: "bypass-এও .env পড়া বাতিল" } }],
    },
    {
      title: { en: "Prompt text can't override", bn: "প্রম্পটের লেখা হারাতে পারে না" },
      body: {
        en: "CLAUDE.md says reading .env is fine. That shapes what Claude tries, not what Claude Code allows. Claude Code enforces the rules, not the model, so the read stays denied.",
        bn: "CLAUDE.md বলছে .env পড়া ঠিক আছে। এটা Claude কী চেষ্টা করে তা বদলায়, Claude Code কী অনুমতি দেয় তা নয়। রুল enforce করে Claude Code, মডেল নয়, তাই পড়াটা বাতিলই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "CLAUDE.md note, no effect", bn: "CLAUDE.md-এর নোট, প্রভাব নেই" } }],
    },
  ],
  learn: [
    { text: { en: "What each of the six modes runs without asking", bn: "ছয়টা মোডের কোনটা প্রশ্ন ছাড়া কী চালায়" }, step: 5 },
    { text: { en: "Why dontAsk suits locked-down CI", bn: "locked-down CI-তে dontAsk কেন কাজের" }, step: 4 },
    { text: { en: "Why bypassPermissions needs a container", bn: "bypassPermissions-এর জন্য কেন container লাগে" }, step: 5 },
    { text: { en: "Deny rules block in every mode", bn: "deny রুল সব মোডে আটকায়" }, step: 6 },
    { text: { en: "CLAUDE.md cannot change what is allowed", bn: "CLAUDE.md অনুমতি বদলাতে পারে না" }, step: 7 },
  ],
  recap: {
    en: "The mode sets what runs without a question. A deny rule is checked first and wins in every mode, bypassPermissions too. Text in your prompt or CLAUDE.md does not change that. The four calls are examples.",
    bn: "মোড ঠিক করে প্রশ্ন ছাড়া কী চলবে। deny রুল আগে দেখা হয় এবং bypassPermissions সহ সব মোডে জেতে। প্রম্পট বা CLAUDE.md-এর লেখা তা বদলায় না। চারটা কল উদাহরণ মাত্র।",
  },
};

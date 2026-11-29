import type { VisualDef } from "./defs.ts";

/** The text of the procedural-memory visual. The token sizes are example numbers. */
export const DEF: VisualDef = {
  id: "procedural-memory",
  title: { en: "Rules load once, skills load on demand", bn: "রুল সবসময় লোড হয়, স্কিল দরকারে" },
  promise: {
    en: "Compare what CLAUDE.md and a skill cost in each session, then change how many sessions are releases.",
    bn: "প্রতি সেশনে CLAUDE.md আর একটা স্কিলের খরচ তুলনা করুন, তারপর কয়টা সেশন রিলিজ তা বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Three rules in CLAUDE.md", bn: "CLAUDE.md-এ তিনটা রুল" },
      body: {
        en: "A QA team writes three rules in CLAUDE.md: run npm test, put Playwright tests in tests/e2e/, never edit a snapshot to pass. They tell the agent how to work. Token sizes here are example numbers.",
        bn: "একটা QA টিম CLAUDE.md-এ তিনটা রুল লেখে: npm test চালানো, Playwright test tests/e2e/-এ রাখা, পাস করাতে snapshot না বদলানো। এগুলো এজেন্টকে কাজের নিয়ম বলে। টোকেনের সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "CLAUDE.md with 3 rules", bn: "৩টি রুলসহ CLAUDE.md" } }],
    },
    {
      title: { en: "Loaded every session", bn: "প্রতি সেশনে লোড" },
      body: {
        en: "Claude reads CLAUDE.md as context in each session. So the rules cost tokens every time (example: 300). The bars show 10 sessions, and every one carries the rules.",
        bn: "Claude প্রতিটা সেশনে CLAUDE.md কনটেক্সট হিসেবে পড়ে। তাই রুলগুলো প্রতিবার টোকেন খরচ করে (উদাহরণ: 300)। বারগুলো ১০টা সেশন দেখায়, সবকটায় রুল আছে।",
      },
      changed: [{ kind: "add", text: { en: "Rules in all 10 sessions", bn: "১০টা সেশনেই রুল" } }],
    },
    {
      title: { en: "Context, not enforced", bn: "কনটেক্সট, জোর করা নয়" },
      body: {
        en: "The third rule matters, but CLAUDE.md is context, not enforced configuration. Claude can still edit a snapshot. The rule loaded, and the action was not blocked.",
        bn: "তৃতীয় রুলটা জরুরি, কিন্তু CLAUDE.md কনটেক্সট, enforced configuration নয়। Claude তবুও snapshot বদলাতে পারে। রুল লোড হয়েছে, কিন্তু কাজটা আটকায়নি।",
      },
      changed: [{ kind: "add", text: { en: "Snapshot edit not blocked", bn: "snapshot বদল আটকায়নি" } }],
    },
    {
      title: { en: "A hook blocks it", bn: "হুক আটকায়" },
      body: {
        en: "To block the action whatever Claude decides, use a PreToolUse hook. The hook is not context. It blocks the snapshot edit, and it adds no tokens to the session.",
        bn: "Claude যা-ই ঠিক করুক, কাজটা আটকাতে PreToolUse hook ব্যবহার করুন। হুক কনটেক্সট নয়। সে snapshot বদল আটকায়, আর সেশনে কোনো টোকেন যোগ করে না।",
      },
      changed: [{ kind: "change", text: { en: "Hook blocks the edit", bn: "হুক বদল আটকায়" } }],
    },
    {
      title: { en: "The checklist grows long", bn: "চেকলিস্ট লম্বা হয়" },
      body: {
        en: "The team adds a long release checklist (example: 1200 tokens) to CLAUDE.md. Now every session carries it, even the sessions that never do a release. Longer files also get followed less well.",
        bn: "টিম CLAUDE.md-এ একটা লম্বা release checklist যোগ করে (উদাহরণ: 1200 টোকেন)। এখন প্রতিটা সেশন সেটা বহন করে, রিলিজ না করা সেশনও। লম্বা ফাইল কম মানাও হয়।",
      },
      changed: [{ kind: "add", text: { en: "Checklist: 1200 tokens", bn: "চেকলিস্ট: 1200 টোকেন" } }, { kind: "change", text: { en: "All bars are full", bn: "সব বার ভরা" } }],
    },
    {
      title: { en: "Move it into a skill", bn: "স্কিলে সরান" },
      body: {
        en: "The checklist is a procedure, so the team moves it into a skill. Use the switch to compare both places. The share of release sessions is an example you can change.",
        bn: "চেকলিস্টটা একটা procedure, তাই টিম সেটা স্কিলে সরায়। সুইচ দিয়ে দুই জায়গা তুলনা করুন। রিলিজ সেশনের ভাগ একটা উদাহরণ, আপনি বদলাতে পারেন।",
      },
      changed: [{ kind: "change", text: { en: "Checklist moved to a skill", bn: "চেকলিস্ট স্কিলে গেল" } }, { kind: "change", text: { en: "Bars fall to rules only", bn: "বার শুধু রুলে নামল" } }],
    },
    {
      title: { en: "Skill loads on release", bn: "রিলিজে স্কিল লোড" },
      body: {
        en: "The body of a skill loads only when Claude uses it. A release request loads the checklist. Other sessions skip it. Slide the release share and watch the average tokens change.",
        bn: "স্কিলের body শুধু তখনই লোড হয় যখন Claude সেটা ব্যবহার করে। রিলিজের অনুরোধ চেকলিস্ট লোড করে। অন্য সেশন সেটা এড়ায়। রিলিজের ভাগ সরান আর গড় টোকেন দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Only release sessions load it", bn: "শুধু রিলিজ সেশনে লোড" } }],
    },
  ],
  learn: [
    { text: { en: "CLAUDE.md loads in every session", bn: "CLAUDE.md প্রতি সেশনে লোড হয়" }, step: 1 },
    { text: { en: "A rule in CLAUDE.md is not enforced", bn: "CLAUDE.md-এর রুল জোর করা নয়" }, step: 2 },
    { text: { en: "A hook can block an action", bn: "হুক একটা কাজ আটকাতে পারে" }, step: 3 },
    { text: { en: "A long procedure costs tokens everywhere", bn: "লম্বা procedure সব জায়গায় টোকেন খরচ করে" }, step: 4 },
    { text: { en: "A skill loads only when used", bn: "স্কিল শুধু ব্যবহার হলে লোড হয়" }, step: 6 },
  ],
  recap: {
    en: "In CLAUDE.md the checklist is in every session. In a skill it loads only on release sessions. Token sizes and the release share are example numbers, not measured.",
    bn: "CLAUDE.md-এ চেকলিস্ট প্রতি সেশনে থাকে। স্কিলে সেটা শুধু রিলিজ সেশনে লোড হয়। টোকেনের সংখ্যা আর রিলিজের ভাগ উদাহরণ, মাপা নয়।",
  },
};

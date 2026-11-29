import type { VisualDef } from "./defs.ts";

/** The text of the GitHub Actions visual. */
export const DEF: VisualDef = {
  id: "github-actions",
  title: { en: "@claude in a pull request", bn: "pull request-এ @claude" },
  promise: {
    en: "See a comment trigger a runner, then switch to a prompt and see the result move from a PR comment to the run log.",
    bn: "একটা কমেন্ট কীভাবে রানার চালায় দেখুন, তারপর prompt-এ বদলান আর দেখুন ফলাফল PR কমেন্ট থেকে রান লগে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Install app, save secret", bn: "অ্যাপ বসান, সিক্রেট রাখুন" },
      body: {
        en: "In the repository, install the Claude GitHub App and save the credential as a secret, ANTHROPIC_API_KEY. The Action uses three app permissions: Contents, Issues and Pull requests.",
        bn: "রিপোজিটরিতে Claude GitHub App বসান আর ক্রেডেনশিয়াল সিক্রেট হিসেবে রাখুন: ANTHROPIC_API_KEY। Action অ্যাপের তিনটা অনুমতি ব্যবহার করে: Contents, Issues ও Pull requests।",
      },
      changed: [
        { kind: "add", text: { en: "Claude GitHub App installed", bn: "Claude GitHub App বসানো হলো" } },
        { kind: "add", text: { en: "Secret ANTHROPIC_API_KEY saved", bn: "সিক্রেট ANTHROPIC_API_KEY রাখা হলো" } },
      ],
    },
    {
      title: { en: "Add the workflow", bn: "ওয়ার্কফ্লো যোগ করুন" },
      body: {
        en: "Copy examples/claude.yml into .github/workflows/. The Action picks its mode from your workflow. No prompt input means interactive. A prompt input means automation. Use the switch to try both.",
        bn: "examples/claude.yml ফাইলটা .github/workflows/-এ কপি করুন। Action আপনার ওয়ার্কফ্লো দেখে মোড ঠিক করে। prompt input না থাকলে interactive। prompt input থাকলে automation। সুইচ দিয়ে দুটোই দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Workflow file claude.yml", bn: "ওয়ার্কফ্লো ফাইল claude.yml" } },
        { kind: "add", text: { en: "Mode picked from the workflow", bn: "ওয়ার্কফ্লো থেকে মোড ঠিক হলো" } },
      ],
    },
    {
      title: { en: "Something triggers it", bn: "কিছু একটা চালু করে" },
      body: {
        en: "Interactive: a tester comments @claude on a pull request. Automation: an event, such as a pull request opened, starts the run. Nobody has to mention Claude.",
        bn: "Interactive: একজন টেস্টার pull request-এ @claude কমেন্ট করেন। Automation: pull request খোলার মতো একটা ইভেন্ট রান শুরু করে। কাউকে Claude-কে মেনশন করতে হয় না।",
      },
      changed: [
        { kind: "add", text: { en: "Trigger: @claude, or any event", bn: "ট্রিগার: @claude বা যেকোনো ইভেন্ট" } },
        { kind: "change", text: { en: "Automation: no mention needed", bn: "Automation-এ মেনশন লাগে না" } },
      ],
    },
    {
      title: { en: "Workflow starts a runner", bn: "ওয়ার্কফ্লো রানার চালায়" },
      body: {
        en: "GitHub starts a runner, here ubuntu-latest. It checks out the repository and passes the secret to the Action input anthropic_api_key. Then Claude Code starts.",
        bn: "GitHub একটা রানার চালু করে, এখানে ubuntu-latest। সে রিপোজিটরি checkout করে আর সিক্রেটটা Action-এর anthropic_api_key input-এ দেয়। তারপর Claude Code শুরু হয়।",
      },
      changed: [
        { kind: "add", text: { en: "Runner with Claude Code", bn: "Claude Code-সহ রানার" } },
        { kind: "add", text: { en: "Secret passed to the Action", bn: "সিক্রেট Action-এ গেল" } },
      ],
    },
    {
      title: { en: "Claude analyzes the code", bn: "Claude কোড বিশ্লেষণ করে" },
      body: {
        en: "Claude analyzes the code and, if asked, makes changes. Each turn uses API tokens. The counter shows 3 turns used (example numbers).",
        bn: "Claude কোড বিশ্লেষণ করে আর বললে পরিবর্তন করে। প্রতিটা টার্নে API token খরচ হয়। কাউন্টারে ৩টা টার্ন খরচ দেখানো হয়েছে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Turn counter (example numbers)", bn: "টার্ন কাউন্টার (উদাহরণ সংখ্যা)" } }],
    },
    {
      title: { en: "The result goes back", bn: "ফলাফল ফিরে যায়" },
      body: {
        en: "Interactive: Claude replies in a comment on the same PR. Automation: the result goes to the workflow run log, by default. Switch the mode and watch the result move.",
        bn: "Interactive: Claude একই PR-এ একটা কমেন্টে উত্তর দেয়। Automation: ফলাফল ডিফল্টভাবে ওয়ার্কফ্লো রান লগে যায়। মোড বদলান আর ফলাফল সরে যেতে দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Result: PR comment or run log", bn: "ফলাফল: PR কমেন্ট বা রান লগ" } },
        { kind: "change", text: { en: "Turns used: 6 (example)", bn: "খরচ হওয়া টার্ন: ৬ (উদাহরণ)" } },
      ],
    },
    {
      title: { en: "Cap turns and cost", bn: "টার্ন ও খরচের সীমা" },
      body: {
        en: "Each run uses GitHub Actions minutes and API tokens. Set --max-turns in claude_args (the page shows 10), set workflow timeouts, and limit parallel runs. Turns used here are example numbers.",
        bn: "প্রতিটা রান GitHub Actions minutes আর API token খরচ করে। claude_args-এ --max-turns দিন (পেজে 10), ওয়ার্কফ্লো টাইমআউট দিন, আর প্যারালাল রান সীমিত করুন। টার্নের সংখ্যা উদাহরণ।",
      },
      changed: [
        { kind: "add", text: { en: "Cap: --max-turns 10", bn: "সীমা: --max-turns 10" } },
        { kind: "add", text: { en: "Timeouts and fewer parallel runs", bn: "টাইমআউট ও কম প্যারালাল রান" } },
      ],
    },
  ],
  learn: [
    { text: { en: "How the Action picks a mode", bn: "Action কীভাবে মোড বেছে নেয়" }, step: 1 },
    { text: { en: "Why automation needs no mention", bn: "Automation-এ কেন মেনশন লাগে না" }, step: 2 },
    { text: { en: "Where the result goes in each mode", bn: "প্রতিটা মোডে ফলাফল কোথায় যায়" }, step: 5 },
    { text: { en: "How --max-turns limits cost", bn: "--max-turns কীভাবে খরচ কমায়" }, step: 6 },
  ],
  recap: {
    en: "No prompt input: interactive, Claude waits for @claude and replies in a PR comment. A prompt input: automation, Claude runs without a mention and the result goes to the run log. Cap turns to limit cost.",
    bn: "prompt input না থাকলে interactive: Claude @claude-এর অপেক্ষা করে আর PR কমেন্টে উত্তর দেয়। prompt input থাকলে automation: মেনশন ছাড়াই চলে, ফলাফল রান লগে যায়। টার্নের সীমা দিয়ে খরচ কমান।",
  },
};

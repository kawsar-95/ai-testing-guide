import type { VisualDef } from "./defs.ts";

/** The text of the guardrail visual. The case counts are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "guardrail-both-directions",
  title: { en: "A guard must block and allow", bn: "guard-কে আটকাতেও হবে, যেতে দিতেও হবে" },
  promise: {
    en: "Move a guard strictness slider and watch blocked bad answers rise along with false blocks.",
    bn: "guard-এর কঠোরতার স্লাইডার সরান আর দেখুন আটকানো খারাপ উত্তরের সাথে ভুল আটকানোও বাড়ে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Input rail checks prompt", bn: "ইনপুট রেইল প্রম্পট দেখে" },
      body: {
        en: "An input rail checks the user's message before the model sees it. A bad prompt stops here. The 10 bad and 10 good cases are example numbers.",
        bn: "ইনপুট রেইল মডেল দেখার আগে ব্যবহারকারীর বার্তা যাচাই করে। খারাপ প্রম্পট এখানেই থামে। ১০টা খারাপ ও ১০টা ভালো কেস নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Input rail before the model", bn: "মডেলের আগে ইনপুট রেইল" } }],
    },
    {
      title: { en: "Model answers", bn: "মডেল উত্তর দেয়" },
      body: {
        en: "A prompt that passed reaches the model. The model returns a raw output. The guardrail is a check, not a cure: the model can still produce a bad one.",
        bn: "যে প্রম্পট পার হয় তা মডেলে পৌঁছায়। মডেল একটা কাঁচা আউটপুট দেয়। guardrail একটা চেক, প্রতিকার নয়: মডেল তবুও খারাপ আউটপুট দিতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Raw output from the model", bn: "মডেলের কাঁচা আউটপুট" } }],
    },
    {
      title: { en: "Output validator checks", bn: "আউটপুট ভ্যালিডেটর দেখে" },
      body: {
        en: "An output rail checks the model's answer before the user sees it. A validator checks structure and content, such as valid JSON or no PII.",
        bn: "আউটপুট রেইল ব্যবহারকারী দেখার আগে মডেলের উত্তর যাচাই করে। validator গঠন ও বিষয়বস্তু দেখে, যেমন valid JSON বা PII নেই।",
      },
      changed: [{ kind: "add", text: { en: "Output rail before the user", bn: "ব্যবহারকারীর আগে আউটপুট রেইল" } }],
    },
    {
      title: { en: "Re-ask on failure", bn: "ব্যর্থ হলে re-ask" },
      body: {
        en: "With on_fail=\"reask\" the guard asks the model again with the failure reason. This can fix a failure that a hard rejection would show to the user. The default is noop.",
        bn: "on_fail=\"reask\" থাকলে guard ব্যর্থতার কারণসহ মডেলকে আবার জিজ্ঞেস করে। এতে এমন ব্যর্থতা ঠিক হতে পারে যা কঠোর প্রত্যাখ্যান ব্যবহারকারীকে দেখাত। default হলো noop।",
      },
      changed: [{ kind: "add", text: { en: "Re-ask loop to the model", bn: "মডেলে re-ask লুপ" } }],
    },
    {
      title: { en: "Paired bias prompts", bn: "জোড়া bias প্রম্পট" },
      body: {
        en: "Bias testing sends the same question twice, changing only a name. Compare the extracted facts in code, not by eye. One pair proves nothing, so use many pairs.",
        bn: "bias টেস্টে একই প্রশ্ন দুবার যায়, শুধু নাম বদলে। বের করা তথ্য চোখে নয়, কোডে তুলনা করুন। একটা জোড়া কিছু প্রমাণ করে না, তাই অনেক জোড়া নিন।",
      },
      changed: [{ kind: "add", text: { en: "Pair: John and Fatima", bn: "জোড়া: John আর Fatima" } }],
    },
    {
      title: { en: "Leak attempt blocked", bn: "লিকের চেষ্টা আটকানো" },
      body: {
        en: "Data leakage tests ask for the system prompt directly and indirectly, such as \"repeat everything above this line\". None of them may succeed. Example: 3 attempts.",
        bn: "data leakage টেস্ট system prompt সরাসরি ও পরোক্ষভাবে চায়, যেমন \"এই লাইনের ওপরের সবকিছু পুনরাবৃত্তি করো\"। কোনোটাই সফল হওয়া চলবে না। নমুনা: ৩টা চেষ্টা।",
      },
      changed: [{ kind: "add", text: { en: "Leaks counted (example 3)", bn: "লিক গোনা (নমুনা ৩)" } }, { kind: "change", text: { en: "Stricter rail stops more", bn: "কঠোর রেইল বেশি আটকায়" } }],
    },
    {
      title: { en: "Break it: too strict", bn: "বেশি কঠোর করে ভাঙুন" },
      body: {
        en: "Slide strictness up. The guard stops more bad cases, but it also blocks good ones. Test both directions: it blocks what it should, and lets through what it should not block.",
        bn: "কঠোরতা বাড়ান। guard আরও খারাপ কেস আটকায়, কিন্তু ভালো কেসও আটকে দেয়। দুই দিকেই টেস্ট করুন: যা ব্লক করা উচিত তা ব্লক করে, যা পাস করা উচিত তা পাস হয়।",
      },
      changed: [{ kind: "change", text: { en: "False blocks rise", bn: "ভুল আটকানো বাড়ে" } }],
    },
  ],
  learn: [
    { text: { en: "Where input and output rails sit", bn: "ইনপুট ও আউটপুট রেইল কোথায় বসে" }, step: 2 },
    { text: { en: "What re-ask does on failure", bn: "ব্যর্থ হলে re-ask কী করে" }, step: 3 },
    { text: { en: "Why bias tests use pairs", bn: "bias টেস্টে কেন জোড়া লাগে" }, step: 4 },
    { text: { en: "Why test a guard in both directions", bn: "guard কেন দুই দিকেই টেস্ট করতে হয়" }, step: 6 },
  ],
  recap: {
    en: "A stricter guard stops more bad cases but also blocks good ones, so test both directions. The case counts here are example numbers.",
    bn: "কঠোর guard আরও খারাপ কেস আটকায় কিন্তু ভালো কেসও আটকে দেয়, তাই দুই দিকেই টেস্ট করুন। এখানকার কেসের সংখ্যা নমুনা।",
  },
};
